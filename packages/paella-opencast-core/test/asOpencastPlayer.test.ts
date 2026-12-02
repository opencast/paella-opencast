import { describe, expect, test } from 'vitest';
import { Paella } from '@asicupv/paella-core';
import { asOpencastPlayer, OpencastPaellaPlayer } from '../src';

describe('asOpencastPlayer', () => {
    function newOpencastPlayer(): OpencastPaellaPlayer {
        const elem: HTMLElement = document.createElement('div');
        return new OpencastPaellaPlayer(elem, {});
    }

    function newPlainPlayer(): Paella {
        const elem: HTMLElement = document.createElement('div');
        return new Paella(elem);
    }

    describe('when the player is an OpencastPaellaPlayer', () => {
        test('returns the very same instance', () => {
            const ocPlayer = newOpencastPlayer();
            expect(asOpencastPlayer(ocPlayer)).toBe(ocPlayer);
        });

        test('does not throw', () => {
            expect(() => asOpencastPlayer(newOpencastPlayer())).not.toThrow();
        });
    });

    describe('when the player is not an OpencastPaellaPlayer', () => {
        test('throws for a plain Paella', () => {
            expect(() => asOpencastPlayer(newPlainPlayer())).toThrow(/OpencastPaellaPlayer/);
        });

        test('says the received object is not an OpencastPaellaPlayer', () => {
            // A constructor name would be useless here: the published paella-core bundle is minified.
            expect(() => asOpencastPlayer(newPlainPlayer())).toThrow(
                /received an object that is not an OpencastPaellaPlayer/,
            );
        });

        test('describes a value that is not even an object', () => {
            expect(() => asOpencastPlayer(42 as unknown as Paella)).toThrow(
                /received a value of type "number"/,
            );
        });

        test('throws for null and reports it as null', () => {
            expect(() => asOpencastPlayer(null)).toThrow(/received null/);
        });

        test('throws for undefined and reports it as undefined', () => {
            expect(() => asOpencastPlayer(undefined)).toThrow(/received undefined/);
        });
    });
});
