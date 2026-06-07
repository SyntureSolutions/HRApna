export class FormulaEvaluator {
  static evaluate(formula, variables) {
    // Basic format: "BASIC * 0.50 + CONVEYANCE"
    let expression = formula;
    
    // Sort variables by length descending to prevent substring replace conflicts
    const sortedKeys = Object.keys(variables).sort((a, b) => b.length - a.length);
    
    for (const key of sortedKeys) {
      const regex = new RegExp(`\\b${key}\\b`, 'g');
      expression = expression.replace(regex, variables[key]);
    }
    
    // Safe mathematical expression evaluation
    // Only allows numbers, basic operators: + - * / ( )
    if (/[^0-9\+\-\*\/\(\)\.\s]/.test(expression)) {
      throw new Error(`Unsafe characters found in evaluated expression: ${expression}`);
    }
    
    try {
      // Safe execution context
      const compute = new Function(`return (${expression});`);
      return Math.round(compute() * 100) / 100;
    } catch (e) {
      throw new Error(`Failed to evaluate formula: ${formula}. Resulting expression: ${expression}`);
    }
  }
}
