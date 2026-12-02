import { Rule, SchematicContext, SchematicsException, Tree } from '@angular-devkit/schematics';
import { NodePackageInstallTask } from '@angular-devkit/schematics/tasks';
import { NodeDependency, NodeDependencyType } from '@schematics/angular/utility/dependencies';
import { addProjectDependency, getProjectDependency, PackageJson } from './package-config';
import * as pkgJson from '../../package.json';

export function ngAdd(): Rule {
  return (tree: Tree, context: SchematicContext) => {
    const pkg = pkgJson as unknown as PackageJson;

    context.logger.info(``);
    context.logger.info(`Installing ${pkg.name} dependencies...`);

    const ngCoreVersionTag = getProjectDependency(tree, '@angular/core')?.version;
    if (!ngCoreVersionTag) {
      throw new SchematicsException('@angular/core version not found');
    }
    context.logger.info(`@angular/core version ${ngCoreVersionTag}`);

    const libraryDeps: NodeDependency[] = [
      {
        name: '@coreui/chartjs',
        type: NodeDependencyType.Default,
        version: pkg.peerDependencies['@coreui/chartjs'],
        overwrite: true
      },
      {
        name: 'chart.js',
        type: NodeDependencyType.Default,
        version: pkg.peerDependencies['chart.js'],
        overwrite: true
      },
      {
        name: 'lodash-es',
        type: NodeDependencyType.Default,
        version: pkg.dependencies['lodash-es'],
        overwrite: true
      }
    ];

    libraryDeps.forEach((dep) => {
      if (addProjectDependency(tree, dep)) {
        context.logger.info(`Added dependency: ${dep.name}@${dep.version}`);
      }
    });

    const library: NodeDependency = {
      name: pkg.name,
      type: NodeDependencyType.Default,
      version: `~${pkg.version}`,
      overwrite: true
    };

    addProjectDependency(tree, library);
    context.logger.info(`Installing ${library.name}@${library.version}`);
    context.addTask(new NodePackageInstallTask());

    return tree;
  };
}
