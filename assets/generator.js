"use strict";

const DartGenerator = (() => {
  const defaults = Object.freeze({
    generateCopyWith: true,
    generateToRawJson: true,
    useNullSafety: true,
    classNameSuffix: "",
    indentation: "2",
    sortProperties: false,
    importJson: true,
    additionalImports: "",
  });

  // Evita colisões com palavras reservadas, membros de Object e métodos gerados.
  const reserved = (
    "assert break case catch class const continue default do dynamic else enum " +
    "extends false final finally for if in is new null rethrow return super " +
    "switch this throw true try var void while with hashCode noSuchMethod " +
    "runtimeType toString copyWith fromJson toJson fromRawJson toRawJson " +
    "jsonDecode jsonEncode int double num bool"
  ).split(" ");

  const capitalize = name => name.charAt(0).toUpperCase() + name.slice(1);
  const isObject = value => value !== null && typeof value === "object" && !Array.isArray(value);

  function unique(name, used) {
    let result = name;
    for (let i = 2; used.has(result); i++) result = name + i;
    used.add(result);
    return result;
  }

  function propertyName(key) {
    const words = key.normalize("NFD").replace(/[\u0300-\u036f]/g, "").match(/[a-zA-Z0-9]+/g);
    if (!words) return "field";
    const name = words.map(capitalize).join("");
    return /^\d/.test(name) ? "field" + name : name[0].toLowerCase() + name.slice(1);
  }

  function typeName(type, nullable = type.nullable) {
    return type.name + (nullable && type.name !== "dynamic" ? "?" : "");
  }

  function decode(type, value) {
    const guard = expression => type.nullable ? `${value} == null ? null : ${expression}` : expression;
    if (type.element) {
      const inner = type.element;
      const item = decode(inner, "item");
      if (item === "item") return guard(`${type.name}.from(${value})`);
      const mark = type.nullable ? "?" : "";
      return `(${value} as List${mark})${mark}.map<${typeName(inner)}>((item) => ${item}).toList()`;
    }
    if (type.model) return guard(`${type.name}.fromJson(${value})`);
    if (type.name === "DateTime") return guard(`DateTime.parse(${value})`);
    if (type.name === "double") return `${value}${type.nullable ? "?" : ""}.toDouble()`;
    return value;
  }

  function encode(type, value) {
    const access = value + (type.nullable ? "?" : "");
    if (type.element) {
      const item = encode(type.element, "item");
      if (item !== "item") return `${access}.map((item) => ${item}).toList()`;
    }
    if (type.model) return `${access}.toJson()`;
    if (type.name === "DateTime") return `${access}.toIso8601String()`;
    return value;
  }

  function renderClass({ name, fields }, options) {
    const indent = options.indentation === "tab" ? "\t" : " ".repeat(Number(options.indentation) === 4 ? 4 : 2);
    const rows = format => fields.map(field => indent.repeat(2) + format(field) + ",");
    const lines = [`class ${name} {`];
    if (fields.length) {
      lines.push(
        ...fields.map(f => `${indent}final ${typeName(f.type)} ${f.name};`),
        "",
        `${indent}const ${name}({`,
        ...rows(f => `${f.type.nullable ? "" : "required "}this.${f.name}`),
        `${indent}});`,
      );
    } else {
      lines.push(`${indent}const ${name}();`);
    }

    if (options.generateCopyWith && fields.length) {
      lines.push(
        "",
        `${indent}${name} copyWith({`,
        ...rows(f => `${typeName(f.type, true)} ${f.name}`),
        `${indent}}) => ${name}(`,
        ...rows(f => `${f.name}: ${f.name} ?? this.${f.name}`),
        `${indent});`,
      );
    }
    if (options.generateToRawJson && options.importJson) {
      lines.push(
        "",
        `${indent}factory ${name}.fromRawJson(String source) =>`,
        `${indent.repeat(3)}${name}.fromJson(jsonDecode(source));`,
        "",
        `${indent}String toRawJson() => jsonEncode(toJson());`,
      );
    }
    lines.push(
      "",
      `${indent}factory ${name}.fromJson(Map<String, dynamic> json) => ${name}(`,
      ...rows(f => `${f.name}: ${decode(f.type, `json[${f.key}]`)}`),
      `${indent});`,
      "",
      `${indent}Map<String, dynamic> toJson() => {`,
      ...rows(f => `${f.key}: ${encode(f.type, f.name)}`),
      `${indent}};`,
      "}",
    );
    return lines.join("\n");
  }

  function generate(className, parsedJson, settings = {}) {
    const options = { ...defaults, ...settings };
    const suffix = String(options.classNameSuffix ?? "").trim();
    const root = capitalize(String(className ?? "").trim());
    const objects = Array.isArray(parsedJson) ? parsedJson : [parsedJson];
    const names = new Set(["String", "List", "Map", "DateTime", "Object", "Function", "Null"]);
    if (!/^[a-zA-Z]\w*$/.test(root) || names.has(root + suffix)) {
      throw new Error("Informe um nome de classe válido, como User ou MeuPedido.");
    }
    if (!/^\w*$/.test(suffix)) {
      throw new Error("Use apenas letras sem acento, números e _ no sufixo das classes.");
    }
    if (!objects.length || !objects.every(isObject)) {
      throw new Error("Use um objeto JSON ou uma lista não vazia de objetos.");
    }

    // Reserva a classe antes de inferir os campos para exibir a raiz primeiro.
    const models = [];
    function createModel(baseName, records) {
      const name = unique(baseName + suffix, names);
      const fields = [];
      models.push({ name, fields });
      const used = new Set(reserved);
      const columns = new Map();
      for (const record of records) {
        for (const [key, value] of Object.entries(record)) {
          if (!columns.has(key)) columns.set(key, []);
          columns.get(key).push(value);
        }
      }
      const keys = [...columns.keys()];
      if (options.sortProperties) keys.sort();
      for (const key of keys) {
        const field = unique(propertyName(key), used);
        const values = columns.get(key);
        const optional = options.useNullSafety || values.length < records.length;
        fields.push({
          name: field,
          key: JSON.stringify(key).replace(/\$/g, "\\$"),
          type: inferType(capitalize(field), values, optional),
        });
      }
      return name;
    }

    function inferType(name, samples, optional = false) {
      const values = samples.filter(value => value !== null);
      const nullable = optional || values.length !== samples.length;
      if (values.length && values.every(isObject)) {
        return { name: createModel(name, values), model: true, nullable };
      }
      if (values.length && values.every(Array.isArray)) {
        const element = inferType(name, values.flat());
        return { name: `List<${typeName(element)}>`, element, nullable };
      }
      let scalar = "dynamic";
      if (values.length && values.every(value => typeof value === "string")) {
        const dates = values.every(value => /^\d{4}-\d{2}-\d{2}T/.test(value) && !isNaN(Date.parse(value)));
        scalar = dates ? "DateTime" : "String";
      } else if (values.length && values.every(Number.isFinite)) {
        scalar = values.every(Number.isInteger) ? "int" : "double";
      } else if (values.length && values.every(value => typeof value === "boolean")) {
        scalar = "bool";
      }
      return { name: scalar, nullable };
    }

    createModel(root, objects);
    const imports = [options.importJson && "import 'dart:convert';", String(options.additionalImports ?? "").trim()];
    return [imports.filter(Boolean).join("\n"), ...models.map(model => renderClass(model, options))]
      .filter(Boolean).join("\n\n");
  }

  return { defaults, generate };
})();

if (typeof module !== "undefined") module.exports = DartGenerator;
else globalThis.DartGenerator = DartGenerator;
