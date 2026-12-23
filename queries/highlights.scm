; highlights.scm for tree-sitter-askem-header
;
; Mirrors the original "Askem Header" TextMate scopes:
;   keyword.declaration.*.header  -> @keyword
;   entity.name.*.header          -> @type / @function / @namespace
;   storage.type.primitive.header -> @type.builtin
;   punctuation.*.header          -> @punctuation.*

; --- Comments ---------------------------------------------------------
(comment) @comment

; --- Keywords -----------------------------------------------------------
[
  "namespace"
  "struct"
  "enum"
  "fn"
] @keyword

(annotation "@" @attribute)
(annotation name: (identifier) @attribute)
(string) @string

; --- Declarations ---------------------------------------------------------
(namespace_declaration name: (identifier) @namespace)

(struct_declaration name: (identifier) @type)
(enum_declaration name: (identifier) @type)
(enum_variant name: (identifier) @constructor)

(function_declaration name: (identifier) @function)

(field_declaration name: (identifier) @property)
(parameter name: (identifier) @variable.parameter)

; --- Types ------------------------------------------------------------------
(primitive_type) @type.builtin
(generic_type base: _ @type.builtin)

(field_declaration type: (identifier) @type)
(parameter type: (identifier) @type)
(function_declaration return_type: (identifier) @type)
(enum_variant (identifier) @type)

; --- Punctuation ---------------------------------------------------------------
"->" @operator
[ "(" ")" "{" "}" ] @punctuation.bracket
[ "," ";" ] @punctuation.delimiter
[ ":" ] @punctuation.delimiter
"<" @punctuation.bracket
">" @punctuation.bracket

; --- Fallback identifiers -------------------------------------------------------
; NOTE: query patterns are matched independently and later captures on the
; same node win in Zed/tree-sitter highlighting. A bare `(identifier) @variable`
; here would override every specific capture above it. Instead, only treat an
; identifier as a plain variable when it appears as a bare type reference
; (a user-defined struct/enum name used as a type) which isn't covered above.
