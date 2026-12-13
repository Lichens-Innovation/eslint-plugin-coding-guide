import type { TSESLint, TSESTree } from "@typescript-eslint/utils";
import ts, { type Type } from "typescript";

// TypeFlags bit values change between TypeScript majors (5.x vs 6.x), so read them from the consumer's `typescript` peer instead of hardcoding them. habit-hooks-disable non-essential-comment
const {
  Any: TYPE_FLAG_ANY,
  Unknown: TYPE_FLAG_UNKNOWN,
  Undefined: TYPE_FLAG_UNDEFINED,
  Null: TYPE_FLAG_NULL,
  Void: TYPE_FLAG_VOID,
  String: TYPE_FLAG_STRING,
  StringLiteral: TYPE_FLAG_STRING_LITERAL,
  TemplateLiteral: TYPE_FLAG_TEMPLATE_LITERAL,
  StringMapping: TYPE_FLAG_STRING_MAPPING,
  Boolean: TYPE_FLAG_BOOLEAN,
  BooleanLiteral: TYPE_FLAG_BOOLEAN_LITERAL,
  Never: TYPE_FLAG_NEVER,
  TypeParameter: TYPE_FLAG_TYPE_PARAMETER,
} = ts.TypeFlags;
const STRING_FLAGS =
  TYPE_FLAG_STRING | TYPE_FLAG_STRING_LITERAL | TYPE_FLAG_TEMPLATE_LITERAL | TYPE_FLAG_STRING_MAPPING;
const NULLISH_FLAGS = TYPE_FLAG_UNDEFINED | TYPE_FLAG_NULL | TYPE_FLAG_VOID;
const BOOLEANISH_FLAGS = TYPE_FLAG_BOOLEAN | TYPE_FLAG_BOOLEAN_LITERAL | TYPE_FLAG_NEVER | NULLISH_FLAGS;

export type TypeResolver = (node: TSESTree.Node) => Type | undefined;

export const createTypeResolver =
  (sourceCode: Readonly<TSESLint.SourceCode>): TypeResolver =>
  (node) => {
    try {
      const services = sourceCode.parserServices;
      if (!services?.program || !services.esTreeNodeToTSNodeMap) return undefined;
      const tsNode = services.esTreeNodeToTSNodeMap.get(node);
      if (!tsNode) return undefined;
      return services.program.getTypeChecker().getTypeAtLocation(tsNode);
    } catch {
      return undefined;
    }
  };

const isStringType = (type: Type): boolean => (type.flags & STRING_FLAGS) !== 0;

/** True for `string`, string literals, and their unions with null/undefined (at least one string member). habit-hooks-disable non-essential-comment */
export const isNullableStringType = (type?: Type): boolean => {
  if (!type) return false;
  if (isStringType(type)) return true;
  if (!type.isUnion()) return false;
  return (
    type.types.some(isStringType) &&
    type.types.every((member) => isStringType(member) || !!(member.flags & NULLISH_FLAGS))
  );
};

/** True for boolean, boolean literals, null/undefined/void/never and unions made only of those. habit-hooks-disable non-essential-comment */
export const isBooleanishType = (type?: Type): boolean => {
  if (!type) return false;
  if (type.flags & BOOLEANISH_FLAGS) return true;
  if (type.isUnion()) return type.types.every(isBooleanishType);
  return false;
};

const getUnionMembers = (type: Type): Type[] => (type.isUnion() ? type.types : [type]);

const hasMemberWithFlags = (type: Type, flags: number): boolean =>
  getUnionMembers(type).some((member) => (member.flags & flags) !== 0);

export const hasNullishMember = (type: Type): boolean => hasMemberWithFlags(type, NULLISH_FLAGS);

export const hasNullMember = (type: Type): boolean => hasMemberWithFlags(type, TYPE_FLAG_NULL);

export const hasUndefinedMember = (type: Type): boolean =>
  hasMemberWithFlags(type, TYPE_FLAG_UNDEFINED | TYPE_FLAG_VOID);

/** True when the type is concrete enough to reason about its nullability (not `any`, `unknown` or a type parameter). habit-hooks-disable non-essential-comment */
export const isResolvedType = (type?: Type): type is Type =>
  !!type && !hasMemberWithFlags(type, TYPE_FLAG_ANY | TYPE_FLAG_UNKNOWN | TYPE_FLAG_TYPE_PARAMETER);
