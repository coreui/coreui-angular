import { HostTree, SchematicContext, TaskConfigurationGenerator } from '@angular-devkit/schematics';
import { UnitTestTree } from '@angular-devkit/schematics/testing';
import { describe, expect, it } from 'vitest';
import * as pkgJson from '../../package.json';
import collection from '../collection.json';
import { ngAdd } from './index';
import { PackageJson } from './package-config';

const pkg = pkgJson as unknown as PackageJson;
const coreuiStyles = pkg.name.endsWith('-pro') ? '@coreui/coreui-pro' : '@coreui/coreui';

async function runNgAdd(packageJson?: object | string, logs: string[] = []) {
  const tree = new UnitTestTree(new HostTree());
  if (packageJson) {
    tree.create('package.json', typeof packageJson === 'string' ? packageJson : JSON.stringify(packageJson));
  }
  const tasks: string[] = [];
  const context = {
    logger: { info: (message: string) => logs.push(message) },
    addTask: (task: TaskConfigurationGenerator) => tasks.push(task.toConfiguration().name)
  };
  await ngAdd()(tree, context as unknown as SchematicContext);
  return { ...JSON.parse(tree.readContent('package.json')), logs, tasks };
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

  it('throws before logging a version when no dependency section has @angular/core', async () => {
    const logs: string[] = [];
    await expect(runNgAdd({ dependencies: { rxjs: '~7.8.0' } }, logs)).rejects.toThrow(
      '@angular/core version not found'
    );
    expect(logs.filter((message) => message.startsWith('@angular/core version'))).toEqual([]);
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

  it('reads the @angular/core version from devDependencies', async () => {
    const { dependencies, devDependencies } = await runNgAdd({ devDependencies: { '@angular/core': '^22.1.0' } });
    expect(dependencies).toMatchObject({
      '@angular/common': '^22.1.0',
      '@angular/forms': '^22.1.0',
      '@angular/router': '^22.1.0'
    });
    expect(dependencies).not.toHaveProperty(['@angular/core']);
    expect(devDependencies).toEqual({ '@angular/core': '^22.1.0' });
  });

  it('throws when @angular/core is only in peerDependencies', async () => {
    await expect(runNgAdd({ peerDependencies: { '@angular/core': '^22.1.0' } })).rejects.toThrow(
      '@angular/core version not found'
    );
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

  it('leaves the Angular packages from devDependencies out of dependencies', async () => {
    const devDependencies = { '@angular/aria': '~22.0.1', '@angular/cdk': '~22.0.2', '@angular/forms': '~22.0.4' };
    const result = await runNgAdd({ dependencies: { '@angular/core': '^22.1.0' }, devDependencies });
    expect(Object.keys(result.dependencies).filter((name) => name in devDependencies)).toEqual([]);
    expect(result.devDependencies).toEqual(devDependencies);
  });

  it('adds the Angular packages the project lists only in peerDependencies', async () => {
    const { dependencies } = await runNgAdd({
      dependencies: { '@angular/core': '^22.1.0' },
      peerDependencies: { '@angular/aria': '^22.0.0', '@angular/forms': '^22.0.0' }
    });
    expect(dependencies).toMatchObject({
      '@angular/aria': pkg.peerDependencies['@angular/aria'],
      '@angular/forms': '^22.1.0'
    });
  });

  it('logs only the dependencies it writes', async () => {
    const { logs } = await runNgAdd({ dependencies: { '@angular/core': '^22.1.0', '@angular/forms': '~22.0.4' } });
    const added = logs.filter((message: string) => message.startsWith('Added dependency: '));
    expect(added).toContain('Added dependency: @angular/router@^22.1.0');
    expect(added).toContain(`Added dependency: ${coreuiStyles}@${pkg.peerDependencies[coreuiStyles]}`);
    expect(added.filter((message: string) => /@angular\/(core|forms)@/.test(message))).toEqual([]);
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

  it('updates the CoreUI packages in the section that already lists them', async () => {
    const { dependencies, devDependencies } = await runNgAdd({
      dependencies: { '@angular/core': '^22.1.0' },
      devDependencies: { [coreuiStyles]: '^4.0.0', [pkg.name]: '~4.0.0' }
    });
    expect(devDependencies).toEqual({
      [coreuiStyles]: pkg.peerDependencies[coreuiStyles],
      [pkg.name]: `~${pkg.version}`
    });
    expect(Object.keys(dependencies).filter((name) => name in devDependencies)).toEqual([]);
  });

  it('reads a package.json saved with a byte order mark', async () => {
    const { dependencies } = await runNgAdd(
      `\uFEFF${JSON.stringify({ dependencies: { '@angular/core': '^22.1.0' } })}`
    );
    expect(dependencies['@angular/common']).toBe('^22.1.0');
  });

  it('schedules a package install', async () => {
    const { tasks } = await runNgAdd({ dependencies: { '@angular/core': '^22.1.0' } });
    expect(tasks).toEqual(['node-package']);
  });
});
