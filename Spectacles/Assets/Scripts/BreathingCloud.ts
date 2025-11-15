// This script makes the object it's on smoothly
// scale up and down, like a calm breath.


@component
export class BreathingScaler extends BaseScriptComponent {

    @input("number")
    minScale: number = 1.0;

    @input("number")
    maxScale: number = 2.0;

    @input("number")
    speed: number = 0.5;

    private transform!: Transform;
    private baseScale!: vec3;

    onAwake() {
        this.transform = this.sceneObject.getTransform();
        this.baseScale = this.transform.getLocalScale();
    }

    onUpdate() {
        const time = getTime();

        // Range: -1 → 1
        const sinValue = Math.sin(time * this.speed);

        // Normalize to 0 → 1
        const normalized = (sinValue + 1.0) * 0.5;

        // Interpolated scale
        const currentScale = this.lerp(this.minScale, this.maxScale, normalized);

        // Apply scale
        this.transform.setLocalScale(
            this.baseScale.uniformScale(currentScale)
        );
    }

    private lerp(a: number, b: number, t: number): number {
        return a + (b - a) * t;
    }
}
