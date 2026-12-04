import test from 'node:test';
import assert from 'node:assert/strict';
import { clampProgress, createCoffeeLoader, DRINK_PRESETS, resolveOptions } from '../src/index.js';

test('clampProgress borne les valeurs entre 0 et 100', () => {
    assert.equal(clampProgress(-25), 0);
    assert.equal(clampProgress(0), 0);
    assert.equal(clampProgress(42.6), 43);
    assert.equal(clampProgress(180), 100);
    assert.equal(clampProgress('invalid'), 0);
});

test('resolveOptions applique les valeurs Litha Espresso par défaut et valide la boisson', () => {
    const defaults = resolveOptions();
    assert.equal(defaults.drink, 'espresso');
    assert.equal(defaults.sound, false);
    assert.equal(defaults.accentColor, '#2E6F40');

    const invalidDrink = resolveOptions({ drink: 'tea' });
    assert.equal(invalidDrink.drink, 'espresso');

    const cappuccino = resolveOptions({ drink: 'cappuccino', sound: true });
    assert.equal(cappuccino.drink, 'cappuccino');
    assert.equal(cappuccino.sound, true);
    assert.ok(DRINK_PRESETS.cappuccino.cremaRatio > DRINK_PRESETS.espresso.cremaRatio);
});

test('createCoffeeLoader gère le cycle start -> setProgress -> complete -> stop sans DOM', () => {
    let readyCalled = false;
    let closeCalled = false;

    const loader = createCoffeeLoader({
        drink: 'lungo',
        autoCloseMs: 0,
        onReady: () => {
            readyCalled = true;
        },
        onClose: () => {
            closeCalled = true;
        },
    });

    loader.start({ indeterminate: false });
    assert.equal(loader.getState().isOpen, true);
    assert.equal(loader.getState().progress, 0);

    loader.setProgress(65);
    assert.equal(loader.getState().progress, 65);
    assert.equal(loader.getState().isReady, false);

    loader.complete();
    assert.equal(loader.getState().progress, 100);
    assert.equal(loader.getState().isReady, true);
    assert.equal(readyCalled, true);

    loader.stop();
    assert.equal(loader.getState().isOpen, false);
    assert.equal(closeCalled, true);

    loader.destroy();
});
