/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.io/license
 */

import { Tree } from '@angular-devkit/schematics';
import { addPackageJsonDependency, NodeDependency, NodeDependencyType } from '@schematics/angular/utility/dependencies';

export interface PackageJson {
  dependencies: Record<string, string>;
  devDependencies?: Record<string, string>;
  name: string;
  peerDependencies: Record<string, string>;
  version: string;
}

/** Finds the specified package in the dependencies or devDependencies of the package.json in the given tree. */
export function getProjectDependency(tree: Tree, name: string): NodeDependency | null {
  if (!tree.exists('package.json')) {
    return null;
  }

  const packageJson = tree.readJson('package.json') as unknown as PackageJson;

  if (packageJson.dependencies?.[name]) {
    return { name, type: NodeDependencyType.Default, version: packageJson.dependencies[name] };
  }
  if (packageJson.devDependencies?.[name]) {
    return { name, type: NodeDependencyType.Dev, version: packageJson.devDependencies[name] };
  }

  return null;
}

/**
 * Writes the dependency to the section that already lists it, or to its own section when none does.
 * A listed dependency without `overwrite` stays as it is.
 * @returns whether the dependency was written
 */
export function addProjectDependency(tree: Tree, dependency: NodeDependency): boolean {
  const listed = getProjectDependency(tree, dependency.name);
  if (listed && !dependency.overwrite) {
    return false;
  }

  addPackageJsonDependency(tree, { ...dependency, type: listed?.type ?? dependency.type });
  return true;
}
