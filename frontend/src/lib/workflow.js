export function createSchema(rows) {
  const keys = [...new Set(rows.flatMap(row => Object.keys(row)))];
  return keys.map(key => ({
    source: key, name: key, included: true,
    type: rows.some(row => typeof row[key] === 'number') ? 'Number' : 'String',
  }));
}

export function mapRows(rows, schema) {
  return rows.map(row => Object.fromEntries(schema.filter(f => f.included)
    .map(f => [f.name.trim(), row[f.source] ?? null])));
}

export function validateRows(rows, schema) {
  const issues = [];
  rows.forEach((row, index) => {
    for (const field of schema.filter(f => f.included)) {
      const value = row[field.name.trim()];
      if (value == null || String(value).trim() === '') continue;
      if (field.type === 'Number' && !Number.isFinite(Number(value))) {
        issues.push({ index, name: field.name.trim(), type: field.type });
      }
      if (field.type === 'Date') {
        const date = String(value);
        const parsed = new Date(date + 'T00:00:00Z');
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
          issues.push({ index, name: field.name.trim(), type: field.type });
        }
      }
    }
  });
  return issues;
}

export function coerceRows(rows, schema) {
  return rows.map(row => Object.fromEntries(schema.filter(f => f.included).map(field => {
    const key = field.name.trim();
    const value = row[key];
    return [key, value == null || String(value).trim() === '' ? null
      : field.type === 'Number' ? Number(value) : String(value)];
  })));
}

// Arithmetic only. Field references use braces, for example {total_obt} / {max_marks}.
export function calculate(expression, row) {
  const tokens = expression.match(/\{[^{}]+\}|(?:\d+(?:\.\d*)?|\.\d+)|[()+\-*/]/g) || [];
  if (tokens.join('').replace(/\s+/g, '') !== expression.replace(/\s+/g, '')) throw new Error('Invalid formula syntax.');
  let index = 0;
  function factor() {
    const token = tokens[index++];
    if (token === '-') return -factor();
    if (token === '+') return factor();
    if (token === '(') {
      const value = sum();
      if (tokens[index++] !== ')') throw new Error('Missing closing parenthesis.');
      return value;
    }
    if (token?.startsWith('{')) {
      const key = token.slice(1, -1);
      if (!(key in row) || row[key] == null || String(row[key]).trim() === '' || !Number.isFinite(Number(row[key]))) {
        throw new Error(`Field ${key} must contain a number.`);
      }
      return Number(row[key]);
    }
    if (token && /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(token)) return Number(token);
    throw new Error('Expected a number or field.');
  }
  function product() {
    let value = factor();
    while (tokens[index] === '*' || tokens[index] === '/') {
      const op = tokens[index++];
      const right = factor();
      value = op === '*' ? value * right : value / right;
    }
    return value;
  }
  function sum() {
    let value = product();
    while (tokens[index] === '+' || tokens[index] === '-') {
      const op = tokens[index++];
      const right = product();
      value = op === '+' ? value + right : value - right;
    }
    return value;
  }
  const result = sum();
  if (index !== tokens.length || !Number.isFinite(result)) throw new Error('Invalid or non-finite result.');
  return result;
}

export function applyCalculations(rows, rules) {
  return rows.map(row => {
    const next = { ...row };
    for (const rule of rules) {
      if (Object.hasOwn(next, rule.name)) throw new Error(`Column ${rule.name} already exists.`);
      next[rule.name] = calculate(rule.expr, next);
    }
    return next;
  });
}
