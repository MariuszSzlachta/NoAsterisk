import {
  importTarget,
  importVisitors,
  ruleMeta,
  sourceContext,
} from "../source-context.mjs";

// Matches the accepted legacy dependencies in arch-lint.sh. No comment-based bypass.
const legacyPairs = new Set([
  "auth:invite-codes",
  "auth:workspaces",
  "categories:auth",
  "categories:transactions",
  "dictionaries:auth",
  "import-profiles:auth",
  "invite-codes:auth",
  "transactions:auth",
  "transactions:categories",
  "user-settings:auth",
]);

export default {
  meta: ruleMeta(
    "Enforce FSD and hexagonal dependency directions for imports and re-exports.",
  ),
  create: (context) => {
    const file = sourceContext(context);
    return importVisitors((node, value) => {
      if (typeof value !== "string") {
        return;
      }

      // Backend fixtures may import real implementations across layers.
      if (file.workspace !== "client" && file.test) {
        return;
      }

      const target = importTarget(value, file);
      const sourceParts = file.source.split("/");
      const targetParts = target?.split("/") ?? [];
      const [sourceRoot, sourceFeature, sourceLayer] = sourceParts;
      const [targetRoot, targetFeature, targetLayer] = targetParts;
      const report = (message) => context.report({ node, message });
      if (file.workspace === "client") {
        if (
          /^(?:@nivo\/|ag-grid)/.test(value) &&
          !file.source.startsWith("shared/adapters/")
        ) {
          report("Import chart/grid libraries through shared/adapters.");
        }

        if (!target) {
          return;
        }

        if (
          sourceRoot === "features" &&
          targetRoot === "features" &&
          sourceFeature !== targetFeature
        ) {
          report(
            "Features cannot depend on other features. Move the shared contract to model/ or shared/.",
          );
        }

        const forbidden = {
          features: ["app", "pages"],
          model: ["app", "pages", "features"],
          shared: ["app", "pages", "features", "model"],
        };
        if (forbidden[sourceRoot]?.includes(targetRoot)) {
          report("Dependency points to a higher FSD layer.");
        }

        if (sourceRoot === "pages") {
          if (targetRoot === "app" && targetFeature !== "layouts") {
            report("Pages may consume app layouts only.");
          }

          if (
            targetRoot === "features" &&
            targetParts.length > 2 &&
            !(targetParts.length === 3 && targetLayer === "index")
          ) {
            report("Pages must consume the feature public entry point.");
          }
        }

        if (
          sourceRoot === "features" &&
          targetRoot === "features" &&
          sourceFeature === targetFeature
        ) {
          const forbiddenLayers = {
            model: ["api", "store", "ui"],
            api: ["store", "ui"],
            store: ["api", "ui"],
          };
          if (forbiddenLayers[sourceLayer]?.includes(targetLayer)) {
            report("Feature dependency violates model/api/store/ui ownership.");
          }
        }
      }

      if (
        file.workspace === "packages/domain" ||
        (file.workspace === "server" && sourceFeature === "domain")
      ) {
        if (
          /^(?:@nestjs\/|drizzle-orm(?:\/|$)|pg$|express$|node:(?:fs|http|https|net|dns|child_process|worker_threads)(?:\/|$)|react$)/.test(
            value,
          ) ||
          (target &&
            targetParts[1] !== "domain" &&
            !value.startsWith("#domain/"))
        ) {
          report(
            "Domain must remain framework-free and may depend only on domain contracts.",
          );
        }
      }

      if (file.workspace !== "server" || file.test) {
        return;
      }

      const dto =
        /\.dto\.ts$/.test(file.basename) ||
        (file.source.includes("/dto/") && file.basename === "types.ts");
      if (
        dto &&
        /^(?:@budget\/domain$|#domain\/|drizzle-orm(?:\/|$))/.test(value)
      ) {
        report(
          "HTTP DTOs own wire types and cannot import domain or persistence types.",
        );
      }

      if (!target) {
        return;
      }

      if (
        sourceFeature === "application" &&
        ["infrastructure", "presentation"].includes(targetFeature)
      ) {
        report("Application cannot import infrastructure or presentation.");
      }

      if (
        sourceFeature === "infrastructure" &&
        targetFeature === "presentation"
      ) {
        report("Infrastructure cannot depend on HTTP presentation.");
      }

      if (
        sourceFeature === "presentation" &&
        targetFeature === "domain" &&
        !["shared", "auth"].includes(targetRoot)
      ) {
        report(
          "Presentation delegates to application; use the approved shared HTTP/security boundary instead of feature domain internals.",
        );
      }

      if (
        dto &&
        targetParts[1] === "domain" &&
        !/^(?:@budget\/domain$|#domain\/)/.test(value)
      ) {
        report("HTTP DTOs own wire types and cannot import domain types.");
      }

      if (
        sourceParts.length > 1 &&
        sourceRoot !== "shared" &&
        targetRoot !== "shared" &&
        sourceRoot !== targetRoot &&
        !legacyPairs.has(`${sourceRoot}:${targetRoot}`)
      ) {
        const ownsModuleImport = context.sourceCode.ast.body.some(
          (statement) =>
            statement.type === "ImportDeclaration" &&
            importTarget(statement.source.value, file)?.startsWith(
              `${targetRoot}/`,
            ) &&
            /\.module(?:\.ts)?$/.test(statement.source.value),
        );
        const moduleWiring =
          file.basename.endsWith(".module.ts") &&
          (/\.module(?:\.ts)?$/.test(value) ||
            (ownsModuleImport &&
              (target.startsWith(`${targetRoot}/domain/ports/`) ||
                target.startsWith(`${targetRoot}/presentation/guards/`))));
        if (!moduleWiring) {
          report(
            "Cross-module internal import is forbidden; consume an exported provider through module wiring.",
          );
        }
      }
    });
  },
};
