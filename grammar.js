/**
 * @file Tree-sitter grammar for Askem Header files
 * @license MIT
 *
 * Reverse-engineered from the "Askem Header" TextMate grammar
 * (source.askem_header). Unlike the main Askem grammar, header files
 * are declaration-only: no expressions, no statement bodies, no
 * literals -- just namespace/struct/enum/fn signatures and types.
 *
 *   - line comments: #...
 *   - namespace <name> { ... }, with @annotations and optional `;`
 *   - struct <name> { field: type, ... }
 *   - enum <name> { Variant, Variant(type, ...), ... }
 *   - fn <name>(param: type, ...) -> type
 *   - types: i32 u32 u8 u16 i8 i16 f32 bool str &str nil array map any,
 *     plus user types
 *   - punctuation: -> : , { } ( )
 */

module.exports = grammar({
  name: "askem_header",

  extras: ($) => [/\s/, $.comment],

  word: ($) => $.identifier,

  rules: {
    source_file: ($) => repeat($._item),

    _item: ($) =>
      choice(
        $.annotation,
        $.namespace_declaration,
        $.struct_declaration,
        $.enum_declaration,
        $.function_declaration
      ),

    // @target("desktop")
    annotation: ($) =>
      seq(
        "@",
        field("name", $.identifier),
        optional(seq("(", sep(",", choice($.string, $.identifier)), ")"))
      ),

    string: (_) => /"[^"]*"/,

    comment: (_) => token(seq("#", /.*/)),

    // namespace <name> { ... }
    namespace_declaration: ($) =>
      prec.right(
        seq(
          "namespace",
          field("name", $.identifier),
          optional(field("body", $.namespace_body))
        )
      ),

    namespace_body: ($) => seq("{", repeat($._item), "}"),

    // struct <name> { field: type, ... }
    struct_declaration: ($) =>
      seq(
        "struct",
        field("name", $.identifier),
        field("body", $.struct_body)
      ),

    struct_body: ($) =>
      seq("{", sep(",", $.field_declaration), optional(","), "}"),

    field_declaration: ($) =>
      seq(field("name", $.identifier), ":", field("type", $._type)),

    // enum <name> { Variant, Variant(type, ...), ... }
    enum_declaration: ($) =>
      seq(
        "enum",
        field("name", $.identifier),
        field("body", $.enum_body)
      ),

    enum_body: ($) =>
      seq("{", sep(",", $.enum_variant), optional(","), "}"),

    enum_variant: ($) =>
      seq(
        field("name", $.identifier),
        optional(seq("(", sep(",", $._type), ")"))
      ),

    // fn <name>(param: type, ...) -> type;
    function_declaration: ($) =>
      prec.right(
        seq(
          "fn",
          field("name", $.identifier),
          field("parameters", $.parameter_list),
          optional(seq("->", field("return_type", $._type))),
          optional(";")
        )
      ),

    parameter_list: ($) => seq("(", sep(",", $.parameter), optional(","), ")"),

    parameter: ($) =>
      seq(field("name", $.identifier), ":", field("type", $._type)),

    // Types: primitives plus user-defined (struct/enum) names
    _type: ($) =>
      choice($.primitive_type, $.generic_type, $.identifier),

    primitive_type: (_) =>
      choice(
        "i32", "u32", "u8", "u16", "i8", "i16",
        "f32", "bool", "str", "&str", "array", "map", "any", "nil"
      ),

    // array/map are shown as bare type keywords in the TextMate grammar;
    // model them as an optional generic parameter list, e.g. array<i32>,
    // map<dynStr, i32>, or bare `array` / `map` with no parameters.
    generic_type: ($) =>
      prec(
        1,
        seq(
          field("base", choice("array", "map")),
          optional(seq("<", sep(",", $._type), ">"))
        )
      ),

    identifier: (_) => /[a-zA-Z_][a-zA-Z0-9_]*/,
  },
});

function sep(separator, rule) {
  return optional(seq(rule, repeat(seq(separator, rule))));
}
