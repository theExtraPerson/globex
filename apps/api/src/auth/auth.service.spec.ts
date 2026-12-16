import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';

jest.mock('bcrypt');
// jest.Mocked<typeof bcrypt> collapses the overload set, which makes
// mockResolvedValue's argument type resolve to `never`. Narrow manually.
const bcryptMock = bcrypt as unknown as {
  compare: jest.Mock<Promise<boolean>, [string, string]>;
  hash: jest.Mock<Promise<string>, [string, number]>;
};

describe('AuthService — refresh token rotation', () => {
  let service: AuthService;
  let prisma: any;
  let jwtService: any;

  const user = {
    id: 'user-1',
    email: 'jane@example.com',
    name: 'Jane',
    role: 'CUSTOMER',
    active: true,
    refreshTokenHash: 'hashed-old-refresh',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    prisma = {
      user: {
        findUnique: jest.fn().mockResolvedValue({ ...user }),
        update: jest.fn().mockResolvedValue({}),
      },
    };
    jwtService = {
      verify: jest.fn().mockReturnValue({ sub: 'user-1' }),
      sign: jest.fn().mockReturnValueOnce('new-access').mockReturnValueOnce('new-refresh'),
    };
    const configService = {
      get: jest.fn((key: string) =>
        key === 'JWT_SECRET' ? 'access-secret' : key === 'JWT_REFRESH_SECRET' ? 'refresh-secret' : undefined,
      ),
    };
    const notifications = {
      sendEmail: jest.fn().mockResolvedValue({ success: true, messageId: 'mail-1' }),
    };
    service = new AuthService(prisma, jwtService, configService as any, notifications as any);
    bcryptMock.compare.mockResolvedValue(true);
    bcryptMock.hash.mockResolvedValue('hashed-new-refresh');
  });

  it('issues a new access/refresh pair and rotates the stored hash', async () => {
    const result = await service.refreshTokens('old-refresh');

    expect(result).toEqual({
      access_token: 'new-access',
      refresh_token: 'new-refresh',
    });

    // Access signed on the access secret, 15 minute life
    expect(jwtService.sign).toHaveBeenCalledWith(
      { email: user.email, role: user.role },
      { secret: 'access-secret', expiresIn: '15m', subject: 'user-1' },
    );
    // Refresh signed on the refresh secret, 7 day life
    expect(jwtService.sign).toHaveBeenCalledWith(
      { email: user.email },
      { secret: 'refresh-secret', expiresIn: '7d', subject: 'user-1' },
    );

    // Rotation: new refresh token hashed and persisted
    expect(bcryptMock.hash).toHaveBeenCalledWith('new-refresh', 10);
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      data: { refreshTokenHash: 'hashed-new-refresh' },
    });
  });

  it('rejects tokens that fail signature verification', async () => {
    jwtService.verify.mockImplementation(() => {
      throw new Error('jwt invalid');
    });

    await expect(service.refreshTokens('tampered')).rejects.toThrow(UnauthorizedException);
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('rejects when the presented token does not match the stored hash (reuse/revoked)', async () => {
    bcryptMock.compare.mockResolvedValue(false as any);

    await expect(service.refreshTokens('replayed')).rejects.toThrow('Invalid refresh token');
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('rejects deactivated users', async () => {
    prisma.user.findUnique.mockResolvedValue({ ...user, active: false });

    await expect(service.refreshTokens('old-refresh')).rejects.toThrow(UnauthorizedException);
  });

  it('rejects users with no stored refresh hash', async () => {
    prisma.user.findUnique.mockResolvedValue({ ...user, refreshTokenHash: null });

    await expect(service.refreshTokens('old-refresh')).rejects.toThrow(UnauthorizedException);
    expect(bcryptMock.compare).not.toHaveBeenCalled();
  });

  it('rejects unknown users', async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(service.refreshTokens('old-refresh')).rejects.toThrow(UnauthorizedException);
  });
});
