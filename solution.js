/*
 * Hashira Placements Assignment Solution
 * 
 * This program finds a secret number using polynomial interpolation
 * and detects any wrong/corrupted data points.
 */

const fs = require('fs');

// Convert a number from any base to decimal
function convertToDecimal(value, base) {
    const baseNum = BigInt(base);
    let result = 0n;
    
    for (let i = 0; i < value.length; i++) {
        const digit = value[i].toLowerCase();
        let digitValue;
        
        if (digit >= '0' && digit <= '9') {
            digitValue = BigInt(digit);
        } else if (digit >= 'a' && digit <= 'z') {
            digitValue = BigInt(digit.charCodeAt(0) - 'a'.charCodeAt(0) + 10);
        } else {
            throw new Error('Invalid digit: ' + digit);
        }
        
        if (digitValue >= baseNum) {
            throw new Error('Digit ' + digit + ' is invalid for base ' + base);
        }
        
        result = result * baseNum + digitValue;
    }
    
    return result;
}

// Find the secret using Lagrange interpolation
function findSecret(points) {
    let secret = 0n;
    
    for (let i = 0; i < points.length; i++) {
        const xi = BigInt(points[i].x);
        const yi = points[i].y;
        
        let numerator = 1n;
        let denominator = 1n;
        
        for (let j = 0; j < points.length; j++) {
            if (i !== j) {
                const xj = BigInt(points[j].x);
                numerator *= (0n - xj);
                denominator *= (xi - xj);
            }
        }
        
        secret += yi * numerator / denominator;
    }
    
    return secret;
}

// Check if a point lies on the polynomial
function evaluatePolynomial(points, x) {
    let result = 0n;
    const xBig = BigInt(x);
    
    for (let i = 0; i < points.length; i++) {
        const xi = BigInt(points[i].x);
        const yi = points[i].y;
        
        let numerator = 1n;
        let denominator = 1n;
        
        for (let j = 0; j < points.length; j++) {
            if (i !== j) {
                const xj = BigInt(points[j].x);
                numerator *= (xBig - xj);
                denominator *= (xi - xj);
            }
        }
        
        result += yi * numerator / denominator;
    }
    
    return result;
}

// Main function to solve the problem
function solve(inputData) {
    const data = typeof inputData === 'string' ? JSON.parse(inputData) : inputData;
    
    const n = data.keys.n;
    const k = data.keys.k;
    
    // Convert all points to decimal
    const allPoints = [];
    const keys = Object.keys(data)
        .filter(key => key !== 'keys')
        .sort((a, b) => parseInt(a) - parseInt(b));
    
    for (const key of keys) {
        const base = parseInt(data[key].base);
        const value = data[key].value;
        const decimalValue = convertToDecimal(value, base);
        
        allPoints.push({
            x: parseInt(key),
            y: decimalValue
        });
    }
    
    // Use first k points to find the secret
    const validPoints = allPoints.slice(0, k);
    const secret = findSecret(validPoints);
    
    // Check all points for validity
    const wrongPoints = [];
    
    for (const point of allPoints) {
        const expected = evaluatePolynomial(validPoints, point.x);
        if (point.y !== expected) {
            wrongPoints.push(point.x);
        }
    }
    
    return {
        secret: secret.toString(),
        wrongPoints: wrongPoints
    };
}

// Read and solve from file
function solveFromFile(filename) {
    try {
        const data = fs.readFileSync(filename, 'utf8');
        const result = solve(data);
        
        console.log(filename + ':');
        console.log('Secret:', result.secret);
        console.log('Wrong points:', result.wrongPoints.length > 0 ? result.wrongPoints.join(', ') : 'None');
        console.log();
        
        return result;
    } catch (error) {
        console.error('Error:', error.message);
        return null;
    }
}

// Main execution
function main() {
    const testFiles = ['test1.json', 'test2.json'];
    
    for (const file of testFiles) {
        if (fs.existsSync(file)) {
            solveFromFile(file);
        }
    }
}

module.exports = { solve, convertToDecimal, findSecret };

if (require.main === module) {
    main();
}
