import { existsSync } from "node:fs";
import path from "node:path";
import { ruleMeta, sourceContext } from "../source-context.mjs";

export default {
  meta: ruleMeta(
    "Implementation units own a folder and explicit local barrel.",
  ),
  create: (context) => {
    const file = sourceContext(context);
    if (
      !file.workspace ||
      file.test ||
      file.story ||
      file.basename.endsWith(".d.ts") ||
      ["index.ts", "types.ts"].includes(file.basename)
    ) {
      return {};
    }

    // Composition roots and documented standalone frontend configuration units.
    if (
      /\.module\.ts$/.test(file.basename) ||
      /^(main|test-setup)\.tsx?$/.test(file.basename)
    ) {
      return {};
    }

    if (
      file.workspace === "client" &&
      ["constants.ts", "nivo-defaults.ts"].includes(file.basename)
    ) {
      return {};
    }

    return {
      Program: (node) => {
        const stem = file.basename
          .replace(/\.(?:tsx?|pattern\.ts)$/, "")
          .replace(
            /\.(?:entity|port|token|handler|repository|adapter|dto|schema)$/,
            "",
          );
        const directory = path.dirname(file.filename);
        if (
          ![stem, file.basename.replace(/\.tsx?$/, "")].includes(
            path.basename(directory),
          )
        ) {
          context.report({
            node,
            message: "Place each implementation in its own named unit folder.",
          });
        }

        if (!existsSync(path.join(directory, "index.ts"))) {
          context.report({
            node,
            message: "Add an explicit local index.ts barrel for this unit.",
          });
        }
      },
    };
  },
};
