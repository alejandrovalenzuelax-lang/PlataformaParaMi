import { expect, it } from 'vitest';
import { ATRIBUTO_SANDBOX_SEGURO } from './logica';

it('autoriza únicamente la ejecución de scripts en el iframe', () => {
  expect(ATRIBUTO_SANDBOX_SEGURO).toBe('allow-scripts');
});
