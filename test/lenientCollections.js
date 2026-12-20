'use strict';

var test = require('tape');
var mockProperty = require('mock-property');
var requireStash = require('require-stash');

var hasCollections = typeof Map === 'function'
    && typeof Set === 'function'
    && typeof WeakMap === 'function'
    && typeof WeakSet === 'function'
    && !!Object.getOwnPropertyDescriptor;
var mapSize = hasCollections && Object.getOwnPropertyDescriptor(Map.prototype, 'size');
var setSize = hasCollections && Object.getOwnPropertyDescriptor(Set.prototype, 'size');
var canMock = !!mapSize && !!setSize && mapSize.configurable && setSize.configurable;

// like core-js before v2.5.0, whose methods do not throw on the wrong kind of collection
function lenient(original, fallback) {
    return function () {
        try {
            return original.apply(this, arguments);
        } catch (e) {
            return fallback;
        }
    };
}

test('collections whose brand checks do not throw', { skip: !canMock }, function (t) {
    t.teardown(mockProperty(Map.prototype, 'size', { get: lenient(mapSize.get, 0) }));
    t.teardown(mockProperty(Set.prototype, 'size', { get: lenient(setSize.get, 0) }));
    t.teardown(mockProperty(WeakMap.prototype, 'has', { value: lenient(WeakMap.prototype.has, false) }));
    t.teardown(mockProperty(WeakSet.prototype, 'has', { value: lenient(WeakSet.prototype.has, false) }));

    t.teardown(requireStash(__dirname, '../'));

    var inspect = require('../'); // eslint-disable-line global-require

    var map = new Map();
    map.set(1, 2);
    var set = new Set();
    set.add(1);

    t.equal(inspect(map), 'Map (1) {1 => 2}', 'Map');
    t.equal(inspect(set), 'Set (1) {1}', 'Set');
    t.equal(inspect(new WeakMap()), 'WeakMap { ? }', 'WeakMap');
    t.equal(inspect(new WeakSet()), 'WeakSet { ? }', 'WeakSet');
    t.equal(inspect({ a: 1 }), '{ a: 1 }', 'plain object');

    t.end();
});
