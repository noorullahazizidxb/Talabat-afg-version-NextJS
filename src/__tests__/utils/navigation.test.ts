import { getSafePath, signInPath } from '@/utils/navigation'

describe('getSafePath', () => {
  it('keeps paths on this site, with their query', () => {
    expect(getSafePath('/order?x=1')).toBe('/order?x=1')
  })

  it.each(['https://evil.example', '//evil.example', '/\\evil.example', '/\t/evil.example', 'javascript:alert(1)', '', null, ['/a']])(
    'rejects %p',
    value => {
      expect(getSafePath(value, '/account')).toBe('/account')
    }
  )

  it('encodes the return address', () => {
    expect(signInPath('/order')).toBe('/auth?returnUrl=%2Forder')
  })
})
