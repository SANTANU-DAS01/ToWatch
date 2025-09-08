const allowedDomains = [
  'gmail.com',
  'hotmail.com',
  'outlook.com',
  'yahoo.com',
  'icloud.com',
  'live.com',
  'msn.com'
];

const isValidEmailDomain = (email) => {
  const domain = email.split('@')[1];
  return allowedDomains.includes(domain.toLowerCase());
};

export { isValidEmailDomain };