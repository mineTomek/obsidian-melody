export class Duration {
    constructor(public readonly denominator: number, public readonly dots: number) {
        if (
            !Number.isSafeInteger(denominator) ||
            denominator <= 0 ||
            (denominator & (denominator - 1)) !== 0 // Checks if denominator is a power of 2
        ) {
            throw new Error(`Duration denominator must be a positive power of 2, got ${denominator}`)
        }

        if (!Number.isSafeInteger(dots) || dots < 0) {
            throw new RangeError(`Duration dots must be a non-negative integer, got ${dots}`)
        }
    }

    get value(): number {
        return (2 - 2 ** -this.dots) / this.denominator
    }

    toBeats(beatDenominator: number = 4): number {
        return this.value * beatDenominator
    }

    toString(): string {
        return `${this.denominator}${".".repeat(this.dots)}`
    }
}
