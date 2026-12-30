const test = require("node:test");
const assert = require("node:assert/strict");
const { generate } = require("../assets/generator.js");

test("gera a classe raiz primeiro e preserva a ordem do JSON", () => {
  const code = generate("User", { id: 1, name: "Ana", active: true, address: { city: "Recife" } });
  assert.ok(code.startsWith([
    "import 'dart:convert';",
    "",
    "class User {",
    "  final int? id;",
    "  final String? name;",
    "  final bool? active;",
    "  final Address? address;",
    "",
    "  const User({",
  ].join("\n")));
  assert.match(code, /User copyWith\(/);
  assert.match(code, /factory User\.fromRawJson\(/);
  assert.match(code, /String toRawJson\(\) => jsonEncode\(toJson\(\)\);/);
  assert.match(code, /Address\.fromJson\(json\["address"\]\)/);
  assert.match(code, /"address": address\?\.toJson\(\)/);
  assert.match(code, /class Address \{/);
});

test("infere tipos de listas, datas e campos ausentes em várias amostras", () => {
  const code = generate("Order", [
    { items: [{ amount: 2 }], tags: [], prices: [1, 2.5], more: null },
    { items: [{ date: "2026-12-21T15:00:00Z", amount: 4 }, null], tags: ["x"] },
  ], { useNullSafety: false });
  assert.match(code, /final List<Items\?> items;/);
  assert.match(code, /required this\.items,/);
  assert.match(code, /final List<String> tags;/);
  assert.match(code, /List<String>\.from\(json\["tags"\]\)/);
  assert.match(code, /final List<double>\? prices;/);
  assert.match(code, /item\.toDouble\(\)/);
  assert.match(code, /final dynamic more;/);
  assert.match(code, /final int amount;/);
  assert.match(code, /final DateTime\? date;/);
  assert.match(code, /DateTime\.parse\(json\["date"\]\)/);
  assert.match(code, /date\?\.toIso8601String\(\)/);
});

test("evita colisões e conserva as chaves originais na serialização", () => {
  const code = generate("User", {
    user: {},
    "user-id": 5,
    user_id: 10,
    class: "A",
    type: "user",
    'a"b$c': false,
  });
  assert.match(code, /class User2 \{\n  const User2\(\);/);
  assert.match(code, /"user-id": userId,/);
  assert.match(code, /"user_id": userId2,/);
  assert.match(code, /"class": class2,/);
  assert.match(code, /"type": type,/);
  assert.ok(code.includes('"a\\"b\\$c": aBC,'));
});

test("aplica as opções a todas as classes sem afetar a próxima conversão", () => {
  const code = generate("item", { z: 1, a: { id: 2 } }, {
    generateCopyWith: false,
    classNameSuffix: "Model",
    importJson: false,
    additionalImports: "import 'dart:math';",
    sortProperties: true,
    indentation: "tab",
  });
  assert.match(code, /^import 'dart:math';\n\nclass ItemModel \{\n\tfinal AModel\? a;/);
  assert.match(code, /class AModel \{\n\tfinal int\? id;/);
  assert.doesNotMatch(code, /copyWith|RawJson|dart:convert/);
  const next = generate("Item", { id: 1 }, { generateToRawJson: false, indentation: "4" });
  assert.doesNotMatch(next, /RawJson|Model/);
  assert.match(next, /class Item \{\n    final int\? id;/);
  assert.match(next, /copyWith/);
});

test("rejeita entradas que não permitem gerar classes", () => {
  for (const invalid of [null, 42, "abc", [], [null], [{}, false], [[]]]) {
    assert.throws(() => generate("User", invalid), /objeto JSON/);
  }
  for (const name of ["", "123", "Meu nome", "String"]) {
    assert.throws(() => generate(name, {}), /nome de classe/);
  }
  assert.throws(() => generate("User", {}, { classNameSuffix: "-" }), /sufixo/);
});
