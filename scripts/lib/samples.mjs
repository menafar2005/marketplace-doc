const methodPattern = "GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS";
const requestLine = new RegExp(`^(${methodPattern})\\s+(\\S+)(?:\\s+HTTP/[\\d.]+)?$`);

const quoteShell = (value) => "'" + value.replaceAll("'", "'\\''") + "'";
const quotePhp = (value) => "'" + value.replaceAll("\\", "\\\\").replaceAll("'", "\\'") + "'";
const quote = (value) => JSON.stringify(value);
const header = (line) => {
  const colon = line.indexOf(":");
  if (colon < 1) throw new Error("Invalid request header");
  return [line.slice(0, colon), line.slice(colon + 1).trimStart()];
};

export function parseHttp(code, methodLabel = "") {
  const [line, ...rest] = code.trim().replace(/\r\n/g, "\n").split("\n");
  const match = requestLine.exec(line) || requestLine.exec(`${methodLabel} ${line}`);
  if (!match) return null;
  const separator = rest.indexOf("");
  const headers = (separator < 0 ? rest : rest.slice(0, separator)).map(header);
  return { method: match[1], url: match[2], headers, body: separator < 0 ? undefined : rest.slice(separator + 1).join("\n") };
}

function parseCurl(code) {
  const command = code.replace(/\\\r?\n/g, "");
  const words = [...command.matchAll(/(?:'[^']*'|"(?:\\.|[^"\\])*"|\\.|[^\s'"\\])+/g)].map(([word]) =>
    [...word.matchAll(/'([^']*)'|"((?:\\.|[^"\\])*)"|\\(.)|([^'"\\]+)/g)]
      .map(([, single, double, escaped, plain]) => single ?? double?.replace(/\\(["\\$`])/g, "$1") ?? escaped ?? plain).join(""));
  const request = { headers: [] };
  for (let i = 1; i < words.length; i++) {
    const word = words[i];
    switch (word) {
      case "--location": case "-L": request.follow = true; break;
      case "--globoff": case "-g": break;
      case "--request": case "-X": request.method = words[++i]; break;
      case "--header": case "-H": request.headers.push(header(words[++i])); break;
      case "--data": case "--data-raw": case "--data-binary": case "-d": request.body = words[++i]; break;
      case "--url": request.url = words[++i]; break;
      default:
        if (word.startsWith("-") || request.url) throw new Error("Unsupported cURL option or argument");
        request.url = word;
    }
  }
  if (!request.url) throw new Error("Missing cURL URL");
  request.method ||= request.body === undefined ? "GET" : "POST";
  return request;
}

function makeCurl({ method, url, headers, body, form }) {
  const args = [`curl --request ${method} ${quoteShell(url)}`];
  for (const [name, value] of headers) args.push(`  --header ${quoteShell(`${name}: ${value}`)}`);
  if (form) {
    for (const { name, value, file } of form) args.push(`  --form ${quoteShell(`${name}=${file ? "@" : ""}${value}`)}`);
  } else if (body !== undefined) args.push(`  --data-raw ${quoteShell(body)}`);
  return args.join(" \\\n");
}

// Render the request data as a string so formatting and values from source examples survive in every language.
export function requestSamples(request, curl = makeCurl(request)) {
  const { method, url, headers, body, form, follow } = request;
  const bodyLines = body?.split("\n").map((line, i, lines) => quote(i < lines.length - 1 ? `${line}\n` : line));
  const bodyLiteral = (indent, joiner) => bodyLines.map((line) => indent + line).join(joiner);
  const headerPairs = (fmt) => headers.map(([name, value]) => fmt(quote(name), quote(value))).join("\n");
  const formLines = (fmt) => form.map(({ name, value, file }) => fmt(quote(name), quote(value), file)).join("\n");
  const pythonForm = form ? `    data={\n${formLines((k, v, file) => file ? "" : `        ${k}: ${v},`)}\n    },\n` +
    `    files={\n${formLines((k, v, file) => file ? `        ${k}: stack.enter_context(open(${v}, "rb")),` : "")}\n    },\n` : "";
  const pythonCall = `response = requests.request(\n    ${quote(method)}, ${quote(url)},\n    headers={\n${headerPairs((k, v) => `        ${k}: ${v},`)}\n    },\n` +
    (bodyLines ? `    data=(\n${bodyLiteral("        ", "\n")}\n    ).encode("utf-8"),\n` : "") + pythonForm + `    allow_redirects=${follow ? "True" : "False"},\n)\nprint(response.text)`;
  const python = `import requests\n` + (form ? `from contextlib import ExitStack\n\nwith ExitStack() as stack:\n${pythonCall.split("\n").map((line) => `    ${line}`).join("\n")}` : `\n${pythonCall}`);

  const jsForm = form ? `import { readFile } from "node:fs/promises";\n\nconst form = new FormData();\n` +
    formLines((k, v, file) => `form.append(${k}, ${file ? `new Blob([await readFile(${v})]), ${v}` : v});`) + `\n\n` : "";
  const jsBody = bodyLines ? `const body = [\n${bodyLiteral("  ", ",\n")}\n].join("");\n\n` : "";
  const js = jsForm + jsBody + `const response = await fetch(${quote(url)}, {\n  method: ${quote(method)},\n  headers: {\n${headerPairs((k, v) => `    ${k}: ${v},`)}\n  },\n` +
    (form ? `  body: form,\n` : bodyLines ? `  body,\n` : "") +
    (follow ? "" : `  redirect: "manual",\n`) + `});\nconsole.log(await response.text());`;
  const ts = js.replace("console.log(await response.text());", "const data: string = await response.text();\nconsole.log(data);");

  const goForm = form ? `\tvar payload bytes.Buffer\n\twriter := multipart.NewWriter(&payload)\n` +
    formLines((k, v, file) => file ? `\tif err := addFile(writer, ${k}, ${v}); err != nil { panic(err) }` : `\tif err := writer.WriteField(${k}, ${v}); err != nil { panic(err) }`) +
    `\n\tif err := writer.Close(); err != nil { panic(err) }\n` : "";
  const goFile = form ? `\nfunc addFile(writer *multipart.Writer, name, path string) error {\n\tfile, err := os.Open(path)\n\tif err != nil { return err }\n\tdefer file.Close()\n\tpart, err := writer.CreateFormFile(name, filepath.Base(path))\n\tif err != nil { return err }\n\t_, err = io.Copy(part, file)\n\treturn err\n}\n` : "";
  const goData = bodyLines ? `\tbody :=\n${bodyLiteral("\t\t", " +\n")}\n` : "";
  const go = `package main\n\nimport (\n\t"fmt"\n\t"io"\n\t"net/http"\n` +
    (form ? `\t"bytes"\n\t"mime/multipart"\n\t"os"\n\t"path/filepath"\n` : bodyLines ? `\t"strings"\n` : "") +
    `)\n\nfunc main() {\n${goForm}${goData}\treq, err := http.NewRequest(${quote(method)}, ${quote(url)}, ${form ? "&payload" : bodyLines ? `strings.NewReader(body)` : "nil"})\n` +
    `\tif err != nil { panic(err) }\n${headerPairs((k, v) => `\treq.Header.Add(${k}, ${v})`)}\n` +
    (form ? `\treq.Header.Set("Content-Type", writer.FormDataContentType())\n` : "") +
    (follow ? `\tclient := http.DefaultClient\n` : `\tclient := &http.Client{CheckRedirect: func(_ *http.Request, _ []*http.Request) error { return http.ErrUseLastResponse }}\n`) +
    `\tres, err := client.Do(req)\n\tif err != nil { panic(err) }\n\tdefer res.Body.Close()\n\tout, err := io.ReadAll(res.Body)\n\tif err != nil { panic(err) }\n\tfmt.Println(string(out))\n}\n${goFile}`;

  const phpForm = form ? `    CURLOPT_POSTFIELDS => [\n${form.map(({ name, value, file }) =>
    `        ${quotePhp(name)} => ${file ? `new CURLFile(${quotePhp(value)})` : quotePhp(value)},`).join("\n")}\n    ],\n` : "";
  const php = `<?php\n$ch = curl_init(${quotePhp(url)});\ncurl_setopt_array($ch, [\n    CURLOPT_CUSTOMREQUEST => ${quotePhp(method)},\n    CURLOPT_RETURNTRANSFER => true,\n` +
    (follow ? `    CURLOPT_FOLLOWLOCATION => true,\n` : "") +
    `    CURLOPT_HTTPHEADER => [\n${headers.map(([k, v]) => `        ${quotePhp(`${k}: ${v}`)},`).join("\n")}\n    ],\n` +
    (bodyLines ? `    CURLOPT_POSTFIELDS => ${quotePhp(body)},\n` : "") + phpForm + `]);\necho curl_exec($ch);\ncurl_close($ch);`;

  const javaForm = form ? `        String boundary = UUID.randomUUID().toString();\n        var payload = new ByteArrayOutputStream();\n` +
    formLines((k, v, file) => `        part(payload, boundary, ${k}, ${v}, ${file});`) +
    `\n        payload.write(("--" + boundary + "--\\r\\n").getBytes(StandardCharsets.UTF_8));\n` : "";
  const javaPart = form ? `\n    static void part(ByteArrayOutputStream out, String boundary, String name, String value, boolean file) throws Exception {\n` +
    `        Path path = file ? Path.of(value) : null;\n        String disposition = "--" + boundary + "\\r\\nContent-Disposition: form-data; name=\\\"" + name + "\\\"";\n` +
    `        if (file) disposition += "; filename=\\\"" + path.getFileName() + "\\\"\\r\\nContent-Type: application/octet-stream";\n` +
    `        out.write((disposition + "\\r\\n\\r\\n").getBytes(StandardCharsets.UTF_8));\n        out.write(file ? Files.readAllBytes(path) : value.getBytes(StandardCharsets.UTF_8));\n        out.write("\\r\\n".getBytes(StandardCharsets.UTF_8));\n    }\n` : "";
  const javaData = bodyLines ? `        String body =\n${bodyLiteral("            ", " +\n")};\n` : "";
  const javaBody = form ? "ofByteArray(payload.toByteArray())" : bodyLines ? "ofString(body)" : "noBody()";
  const java = `import java.net.URI;\nimport java.net.http.HttpClient;\nimport java.net.http.HttpRequest;\nimport java.net.http.HttpResponse;\n` +
    (form ? `import java.io.ByteArrayOutputStream;\nimport java.nio.charset.StandardCharsets;\nimport java.nio.file.Files;\nimport java.nio.file.Path;\nimport java.util.UUID;\n` : "") +
    `\npublic class Main {\n    public static void main(String[] args) throws Exception {\n${javaForm}${javaData}` +
    `        HttpRequest request = HttpRequest.newBuilder(URI.create(${quote(url)}))\n${headerPairs((k, v) => `            .header(${k}, ${v})`)}\n` +
    (form ? `            .header("Content-Type", "multipart/form-data; boundary=" + boundary)\n` : "") +
    `            .method(${quote(method)}, HttpRequest.BodyPublishers.${javaBody})\n            .build();\n` +
    `        var client = HttpClient.newBuilder().followRedirects(HttpClient.Redirect.${follow ? "NORMAL" : "NEVER"}).build();\n` +
    `        var response = client.send(request, HttpResponse.BodyHandlers.ofString());\n        System.out.println(response.body());\n    }\n${javaPart}}`;

  return [
    { label: "cURL", lang: "bash", code: curl },
    { label: "Python", lang: "python", code: python },
    { label: "JavaScript", lang: "javascript", code: js },
    { label: "TypeScript", lang: "typescript", code: ts },
    { label: "Go", lang: "go", code: go },
    { label: "PHP", lang: "php", code: php },
    { label: "Java", lang: "java", code: java },
  ];
}

export function samplesFor({ request }) {
  if (!/^\s*curl\s/.test(request)) throw new Error("Expected a cURL request");
  return requestSamples(parseCurl(request), request);
}
