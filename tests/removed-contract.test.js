import {test} from "node:test";
import {strict as assert} from "node:assert";
import {existsSync, readFileSync, readdirSync} from "node:fs";

const directory = new URL("../public/", import.meta.url);
const file = "files/contracts/bergvl.ru-contract-20260227.docx";

test("Removed contract: file is absent from source and build", () => {
  assert.equal(existsSync(new URL("../src/" + file, import.meta.url)), false);
  assert.equal(existsSync(new URL(file, directory)), false);
});

test("Removed contract: generated pages contain no download link or empty section", () => {
  for (const name of readdirSync(directory).filter((name) =>
    name.endsWith(".html")
  )) {
    const html = readFileSync(new URL(name, directory), "utf8");
    assert.doesNotMatch(
      html,
      /files\/contracts\/|id="contracts"|docs\.html#contracts/,
      name
    );
  }
  const docs = readFileSync(new URL("docs.html", directory), "utf8");
  assert.doesNotMatch(docs, /договор перевозки/i);
  assert.match(docs, /href="\/files\/tn\.docx"/);
});

test("Removed contract: exact old URL has a Gone rule before domain redirects", () => {
  const config = readFileSync(new URL(".htaccess", directory), "utf8");
  const rule =
    "RewriteRule ^files/contracts/bergvl\\.ru-contract-20260227\\.docx$ - [G,L]";
  assert.ok(config.includes(rule));
  assert.ok(config.indexOf(rule) < config.indexOf("RewriteCond %{HTTP_HOST}"));
});
