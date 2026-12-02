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

    const addDependency = (dep: NodeDependency) => {
      if (addProjectDependency(tree, dep)) {
        context.logger.info(`Added dependency: ${dep.name}@${dep.version}`);
      }
    };

    const projectDeps: NodeDependency[] = [
      { name: '@angular/common', type: NodeDependencyType.Default, version: ngCoreVersionTag, overwrite: false },
      { name: '@angular/core', type: NodeDependencyType.Default, version: ngCoreVersionTag, overwrite: false },
      { name: '@angular/forms', type: NodeDependencyType.Default, version: ngCoreVersionTag, overwrite: false },
      { name: '@angular/router', type: NodeDependencyType.Default, version: ngCoreVersionTag, overwrite: false }
    ];

    projectDeps.forEach(addDependency);

    const libraryDeps: NodeDependency[] = [
      {
        name: '@angular/aria',
        type: NodeDependencyType.Default,
        version: pkg.peerDependencies['@angular/aria'],
        overwrite: false
      },
      {
        name: '@angular/cdk',
        type: NodeDependencyType.Default,
        version: pkg.peerDependencies['@angular/cdk'],
        overwrite: false
      },
      {
        name: '@coreui/coreui',
        type: NodeDependencyType.Default,
        version: pkg.peerDependencies['@coreui/coreui'],
        overwrite: true
      },
      {
        name: '@coreui/icons-angular',
        type: NodeDependencyType.Default,
        version: pkg.peerDependencies['@coreui/icons-angular'],
        overwrite: true
      },
      {
        name: '@popperjs/core',
        type: NodeDependencyType.Default,
        version: pkg.dependencies['@popperjs/core'],
        overwrite: true
      }
    ];

    libraryDeps.forEach(addDependency);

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
