import { HostTree } from '@angular-devkit/schematics';
import { SchematicTestRunner, UnitTestTree } from '@angular-devkit/schematics/testing';
import { fileURLToPath } from 'node:url';
import { lastValueFrom } from 'rxjs';
import { describe, expect, it } from 'vitest';
import * as pkgJson from '../../package.json';
import collection from '../collection.json';
import { ngAdd } from './index';
import { PackageJson } from './package-config';

const pkg = pkgJson as unknown as PackageJson;
const coreuiStyles = pkg.name.endsWith('-pro') ? '@coreui/coreui-pro' : '@coreui/coreui';

async function runNgAdd(packageJson?: object) {
  const runner = new SchematicTestRunner(pkg.name, fileURLToPath(new URL('../collection.json', import.meta.url)));
  const tree = new UnitTestTree(new HostTree());
  if (packageJson) {
    tree.create('package.json', JSON.stringify(packageJson));
  }
  await lastValueFrom(runner.callRule(ngAdd(), tree));
  return { dependencies: JSON.parse(tree.readContent('package.json')).dependencies, tasks: runner.tasks };
}

describe('ng-add', () => {
  it('registers the exported ngAdd factory', async () => {
    const [path, name] = collection.schematics['ng-add'].factory.split('#');
    const factoryModule = await import(/* @vite-ignore */ new URL(`../${path}.ts`, import.meta.url).href);
    expect(factoryModule[name]).toBe(ngAdd);
  });

  it('throws when the project has no package.json', async () => {
    await expect(runNgAdd()).rejects.toThrow('@angular/core version not found');
  });

  it('throws when @angular/core is not a dependency', async () => {
    await expect(runNgAdd({ dependencies: { rxjs: '~7.8.0' } })).rejects.toThrow('@angular/core version not found');
  });

  it('adds Angular packages at the @angular/core version of the project', async () => {
    const { dependencies } = await runNgAdd({ dependencies: { '@angular/core': '^22.1.0' } });
    expect(dependencies).toMatchObject({
      '@angular/common': '^22.1.0',
      '@angular/core': '^22.1.0',
      '@angular/forms': '^22.1.0',
      '@angular/router': '^22.1.0'
    });
  });

  it('keeps the Angular packages the project already has', async () => {
    const angularPackages = {
      '@angular/aria': '~22.0.1',
      '@angular/cdk': '~22.0.2',
      '@angular/common': '~22.0.3',
      '@angular/forms': '~22.0.4',
      '@angular/router': '~22.0.5'
    };
    const { dependencies } = await runNgAdd({ dependencies: { '@angular/core': '^22.1.0', ...angularPackages } });
    expect(dependencies).toMatchObject(angularPackages);
  });

  it('adds the library and its dependencies at the versions the library declares', async () => {
    const { dependencies } = await runNgAdd({ dependencies: { '@angular/core': '^22.1.0' } });
    expect(dependencies).toMatchObject({
      '@angular/aria': pkg.peerDependencies['@angular/aria'],
      '@angular/cdk': pkg.peerDependencies['@angular/cdk'],
      [coreuiStyles]: pkg.peerDependencies[coreuiStyles],
      '@coreui/icons-angular': pkg.peerDependencies['@coreui/icons-angular'],
      '@popperjs/core': pkg.dependencies['@popperjs/core'],
      [pkg.name]: `~${pkg.version}`
    });
  });

  it('replaces older versions of the library and its CoreUI dependencies', async () => {
    const { dependencies } = await runNgAdd({
      dependencies: {
        '@angular/core': '^22.1.0',
        [coreuiStyles]: '^4.0.0',
        '@coreui/icons-angular': '~4.0.0',
        '@popperjs/core': '2.0.0',
        [pkg.name]: '~4.0.0'
      }
    });
    expect(dependencies).toMatchObject({
      [coreuiStyles]: pkg.peerDependencies[coreuiStyles],
      '@coreui/icons-angular': pkg.peerDependencies['@coreui/icons-angular'],
      '@popperjs/core': pkg.dependencies['@popperjs/core'],
      [pkg.name]: `~${pkg.version}`
    });
  });

  it('schedules a package install', async () => {
    const { tasks } = await runNgAdd({ dependencies: { '@angular/core': '^22.1.0' } });
    expect(tasks.map((task) => task.name)).toEqual(['node-package']);
  });
});
