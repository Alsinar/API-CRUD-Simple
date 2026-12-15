import { pick } from '../../src/utils/pick';

describe('pick', () => {
  it('keeps only the allowed keys', () => {
    expect(pick({ a: 1, b: 2, c: 3 }, ['a', 'c'])).toEqual({ a: 1, c: 3 });
  });

  it('skips allowed keys that are missing', () => {
    expect(pick({ a: 1 }, ['a', 'b'])).toEqual({ a: 1 });
  });

  it('ignores inherited properties', () => {
    const source = Object.create({ inherited: true });
    expect(pick(source, ['inherited'])).toEqual({});
  });

  it.each([undefined, null, 'text', 42])('returns {} for non-object input %p', (input) => {
    expect(pick(input, ['a'])).toEqual({});
  });
});
