export interface CryptoResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface EncryptedData {
  salt: string;
  iv: string;
  data: string;
}

export const useCrypto = async (password: string = '') => {
  /**
   * 从密码派生密钥
   */
  const deriveKey = async (salt: string): Promise<CryptoKey> => {
    // 将密码转换为 ArrayBuffer
    const encoder = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      encoder.encode(password),
      { name: 'PBKDF2' },
      false,
      ['deriveKey'],
    );

    // 将盐转换为 ArrayBuffer
    const saltBuffer = encoder.encode(salt);

    // 派生密钥
    const key = await crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: saltBuffer,
        iterations: 100000,
        hash: 'SHA-256',
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt'],
    );

    return key;
  };

  /**
   * 生成随机盐值或 IV
   */
  const generateRandomValues = (size: number): string => {
    const array = new Uint8Array(size);
    crypto.getRandomValues(array);
    return btoa(String.fromCharCode(...array));
  };

  /**
   * 对数据进行哈希处理
   */
  const hash = async (data: string): Promise<CryptoResult<string>> => {
    try {
      const encoder = new TextEncoder();
      const dataBuffer = encoder.encode(data);
      const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');

      return {
        success: true,
        data: hashHex,
      };
    } catch (error: any) {
      return {
        success: false,
        error: `Hash failed: ${error.message}`,
      };
    }
  };

  /**
   * 验证数据是否与给定哈希匹配
   */
  const verify = async (data: string, hashToVerify: string): Promise<CryptoResult<boolean>> => {
    try {
      const hashedData = await hash(data);
      if (!hashedData.success) {
        return {
          success: false,
          error: hashedData.error,
        };
      }

      const isValid = hashedData.data === hashToVerify;
      return {
        success: true,
        data: isValid,
      };
    } catch (error: any) {
      return {
        success: false,
        error: `Verify failed: ${error.message}`,
      };
    }
  };

  /**
   * 加密数据
   */
  const encrypt = async (plainText: string): Promise<CryptoResult<EncryptedData>> => {
    try {
      // 生成随机盐和 IV
      const randomSalt = generateRandomValues(16);
      const iv = generateRandomValues(12); // GCM 推荐 12 字节 IV

      // 使用提供的密码和随机盐派生密钥
      const key = await deriveKey(randomSalt);

      // 编码明文
      const encoder = new TextEncoder();
      const plainTextBuffer = encoder.encode(plainText);
      const ivBuffer = Uint8Array.from(atob(iv), (c) => c.charCodeAt(0));

      // 执行加密
      const encryptedBuffer = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv: ivBuffer },
        key,
        plainTextBuffer,
      );

      // 将加密结果转换为 Base64 字符串
      const encryptedData = btoa(String.fromCharCode(...new Uint8Array(encryptedBuffer)));

      return {
        success: true,
        data: {
          salt: randomSalt,
          iv: iv,
          data: encryptedData,
        },
      };
    } catch (error: any) {
      debugger;
      return {
        success: false,
        error: `Encryption failed: ${error.message}`,
      };
    }
  };

  /**
   * 解密数据
   */
  const decrypt = async (encryptedData: EncryptedData): Promise<CryptoResult<string>> => {
    try {
      // 使用提供的密码和存储的盐派生密钥
      const key = await deriveKey(encryptedData.salt);

      // 解码 IV 和加密数据
      const ivBuffer = Uint8Array.from(atob(encryptedData.iv), (c) => c.charCodeAt(0));
      const dataBuffer = Uint8Array.from(atob(encryptedData.data), (c) => c.charCodeAt(0));

      // 执行解密
      const decryptedBuffer = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: ivBuffer },
        key,
        dataBuffer,
      );

      // 解码为字符串
      const decoder = new TextDecoder();
      const decryptedText = decoder.decode(decryptedBuffer);

      return {
        success: true,
        data: decryptedText,
      };
    } catch (error: any) {
      return {
        success: false,
        error: `Decryption failed: ${error.message}`,
      };
    }
  };

  const _crypto = {
    hash,
    verify,
    encrypt,
    decrypt,
    generateRandomValues,
  };

  return _crypto;
};

// 导出一个便捷函数，用于获取仅哈希功能的实例
export const createHasher = () => {
  return {
    hash: async (data: string): Promise<CryptoResult<string>> => {
      const encoder = new TextEncoder();
      const dataBuffer = encoder.encode(data);
      const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');

      return {
        success: true,
        data: hashHex,
      };
    },
  };
};
