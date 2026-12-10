import noConstAssertions from "./rules/no-const-assertions.mjs";
import noSuppressions from "./rules/no-suppressions.mjs";
import noDefiniteAssignment from "./rules/no-definite-assignment.mjs";
import explicitBarrels from "./rules/explicit-barrels.mjs";
import singleExport from "./rules/single-export.mjs";
import extractedUnits from "./rules/extracted-units.mjs";
import arrowFunctions from "./rules/arrow-functions.mjs";
import importBoundaries from "./rules/import-boundaries.mjs";
import pureModel from "./rules/pure-model.mjs";
import dtoContract from "./rules/dto-contract.mjs";
import namedPatterns from "./rules/named-patterns.mjs";
import designTokens from "./rules/design-tokens.mjs";
import unitLayout from "./rules/unit-layout.mjs";
import reactComponents from "./rules/react-components.mjs";
import blankLineAfterIf from "./rules/blank-line-after-if.mjs";
import reviewUnknown from "./rules/review-unknown.mjs";
import preferImmutable from "./rules/prefer-immutable.mjs";

export default {
  meta: { name: "budget", version: "1.0.0" },
  rules: {
    "no-const-assertions": noConstAssertions,
    "no-suppressions": noSuppressions,
    "no-definite-assignment": noDefiniteAssignment,
    "explicit-barrels": explicitBarrels,
    "single-export": singleExport,
    "extracted-units": extractedUnits,
    "arrow-functions": arrowFunctions,
    "import-boundaries": importBoundaries,
    "pure-model": pureModel,
    "dto-contract": dtoContract,
    "named-patterns": namedPatterns,
    "design-tokens": designTokens,
    "unit-layout": unitLayout,
    "react-components": reactComponents,
    "blank-line-after-if": blankLineAfterIf,
    "review-unknown": reviewUnknown,
    "prefer-immutable": preferImmutable,
  },
};
