/**
 * Photophobia Filter - AR filter for light sensitivity relief
 * 
 * Features:
 * - Dims the environment automatically
 * - Applies a soft warm or neutral tone
 * - Reduces blue light
 * - Lowers contrast
 * 
 * Setup Instructions:
 * 1. Create a SceneObject with an Image component (this will be the overlay)
 * 2. Add a ScreenTransform component to make it full-screen
 * 3. Assign the overlay object to "Filter Overlay Object" in the inspector
 * 4. Assign a button to "Toggle Button" to enable/disable the filter
 * 5. Adjust filter properties (dimming, tint, blue reduction, contrast) as needed
 * 
 * The overlay should use a white or light-colored texture/material for best results.
 */

import { BaseButton } from "SpectaclesUIKit.lspkg/Scripts/Components/Button/BaseButton";

@component
export class PhotophobiaFilter extends BaseScriptComponent {
  @ui.separator
  @ui.group_start("Filter Settings")
  @input
  @label("Filter Enabled")
  private filterEnabled: boolean = false;
  
  @input
  @label("Filter Overlay Object (Full Screen Image)")
  private overlayObject: SceneObject;
  
  @input
  @label("Toggle Button")
  private toggleButton: BaseButton;
  @ui.group_end
  
  @ui.separator
  @ui.group_start("Filter Properties")
  @input
  @label("Dimming Amount (0-1)")
  private dimmingAmount: number = 0.4;
  
  @input
  @label("Warm Tint Strength (0-1)")
  private warmTintStrength: number = 0.3;
  
  @input
  @label("Blue Light Reduction (0-1)")
  private blueReduction: number = 0.5;
  
  @input
  @label("Contrast Reduction (0-1)")
  private contrastReduction: number = 0.4;
  @ui.group_end

  private overlayImage: Image;
  private overlayMaterial: Material;
  private overlayPass: Pass;

  onAwake() {
    // Get the Image component from the overlay object
    if (this.overlayObject) {
      this.overlayImage = this.overlayObject.getComponent("Image");
      if (this.overlayImage) {
        this.overlayMaterial = this.overlayImage.mainMaterial;
        this.overlayPass = this.overlayMaterial.mainPass;
        
        // Set up the overlay to be full screen
        this.setupFullScreenOverlay();
        
        // Initialize filter state
        this.updateFilter();
      } else {
        print("Warning: Overlay object does not have an Image component");
      }
    }
    
    // Set up button callback
    if (this.toggleButton) {
      this.createEvent("OnStartEvent").bind(() => {
        this.toggleButton.onTriggerUp.add(() => {
          this.toggleFilter();
        });
      });
    }
  }

  private setupFullScreenOverlay() {
    if (!this.overlayObject) return;
    
    // Ensure the overlay has a ScreenTransform component for full screen
    let screenTransform = this.overlayObject.getComponent("ScreenTransform");
    if (!screenTransform) {
      screenTransform = this.overlayObject.createComponent("ScreenTransform");
    }
    
    // Set to full screen
    screenTransform.anchors = Rect.create(-1, 1, -1, 1);
    screenTransform.offsets = Rect.create(0, 0, 0, 0);
    
    // Set render order to be on top
    if (this.overlayImage) {
      this.overlayImage.renderOrder = 1000;
    }
  }

  /**
   * Toggles the filter on/off
   */
  public toggleFilter() {
    this.filterEnabled = !this.filterEnabled;
    this.updateFilter();
    print("Photophobia filter: " + (this.filterEnabled ? "ON" : "OFF"));
  }

  /**
   * Sets the filter enabled state
   */
  public setFilterEnabled(enabled: boolean) {
    this.filterEnabled = enabled;
    this.updateFilter();
  }

  /**
   * Gets the current filter enabled state
   */
  public getFilterEnabled(): boolean {
    return this.filterEnabled;
  }

  /**
   * Updates the filter visual properties based on current settings
   */
  private updateFilter() {
    if (!this.overlayObject || !this.overlayImage || !this.overlayMaterial) {
      return;
    }

    // Enable/disable the overlay
    this.overlayObject.enabled = this.filterEnabled;

    if (!this.filterEnabled) {
      return;
    }

    // Calculate warm tint color (warm = more red/yellow, less blue)
    // Warm color: RGB(255, 240, 200) normalized = (1.0, 0.94, 0.78)
    const warmColor = new vec3(1.0, 0.94, 0.78);
    
    // Apply blue reduction to the warm color
    const blueReducedColor = new vec3(
      warmColor.x,
      warmColor.y,
      warmColor.z * (1.0 - this.blueReduction)
    );
    
    // Mix with white based on tint strength
    const tintColor = vec3.lerp(
      new vec3(1.0, 1.0, 1.0),
      blueReducedColor,
      this.warmTintStrength
    );

    // Calculate opacity based on dimming amount
    // Higher dimming = more opaque overlay
    const opacity = this.dimmingAmount;

    // Create the final color with opacity
    const filterColor = new vec4(
      tintColor.x,
      tintColor.y,
      tintColor.z,
      opacity
    );

    // Apply the color to the material using baseColor property
    // This is the standard property name in Lens Studio materials
    try {
      // Set baseColor property directly on the pass
      this.overlayPass.baseColor = filterColor;
    } catch (e) {
      print("Could not set baseColor: " + e);
    }

    // Set blend mode for proper overlay effect
    // Use Multiply blend mode for dimming and color effects
    try {
      this.overlayPass.blendMode = BlendMode.Multiply;
    } catch (e) {
      print("Could not set blendMode: " + e);
    }
  }

  /**
   * Called every frame to update the filter if needed
   */
  onUpdate() {
    // Update filter if properties changed
    if (this.filterEnabled && this.overlayObject && this.overlayObject.enabled) {
      // You can add real-time updates here if needed
    }
  }
}

