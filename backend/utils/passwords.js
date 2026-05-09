const crypto = require("crypto");

const SCRYPT_KEY_LENGTH = 64;

const scryptAsync = (password, salt) =>
  new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, SCRYPT_KEY_LENGTH, (error, derivedKey) => {
      if (error) {
        reject(error);
        return;
      }

      resolve(derivedKey.toString("hex"));
    });
  });

const hashPassword = async (password) => {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = await scryptAsync(password, salt);
  return `scrypt$${salt}$${hash}`;
};

const comparePassword = async (password, storedPassword) => {
  if (!storedPassword) {
    return false;
  }

  if (!storedPassword.startsWith("scrypt$")) {
    return password === storedPassword;
  }

  const parts = storedPassword.split("$");

  if (parts.length !== 3) {
    return false;
  }

  const [, salt, storedHash] = parts;
  const generatedHash = await scryptAsync(password, salt);

  return crypto.timingSafeEqual(
    Buffer.from(generatedHash, "hex"),
    Buffer.from(storedHash, "hex")
  );
};

module.exports = {
  hashPassword,
  comparePassword,
};
