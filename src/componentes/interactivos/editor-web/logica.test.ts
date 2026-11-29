import { describe, expect, it } from 'vitest';
import { ATRIBUTO_SANDBOX_SEGURO, construirDocumentoSeguro } from './logica';

describe('editor web seguro en sandbox', () => {
  it('jamás incluye allow-same-origin en el atributo sandbox', () => {
    expect(ATRIBUTO_SANDBOX_SEGURO).toBe('allow-scripts');
    expect(ATRIBUTO_SANDBOX_SEGURO).not.toContain('allow-same-origin');
    expect(ATRIBUTO_SANDBOX_SEGURO).not.toContain('allow-top-navigation');
  });

  it('inyecta CSP restrictiva y escapa cierres de script y style', () => {
    const doc = construirDocumentoSeguro(
      '<p>Hola</p>',
      'body { color: red; }</style><script>alert(1)</script>',
      'console.log("</script>");',
    );
    expect(doc).toContain("default-src 'none'");
    expect(doc).toContain('<\\/style');
    expect(doc).toContain('<\\/script');
  });
});
