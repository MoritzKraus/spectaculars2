import { ToggleButton } from "SpectaclesInteractionKit.lspkg/Components/UI/ToggleButton/ToggleButton";
import { SIK } from "SpectaclesInteractionKit.lspkg/SIK";
import { BaseButton } from "SpectaclesUIKit.lspkg/Scripts/Components/Button/BaseButton";

@component
export class PictureController extends BaseScriptComponent {
  @input scannerPrefab: ObjectPrefab;

  @input 
  private button : BaseButton;

  private static captureCount: number = 0;
  private static isCapturingEnabled: boolean = false;
  private static readonly MAX_CAPTURES: number = 5;

  private isEditor = global.deviceInfoSystem.isEditor();

  private rightHand = SIK.HandInputData.getHand("right");
  private leftHand = SIK.HandInputData.getHand("left");

  private leftDown = false;
  private rightDown = false;

  onAwake() {
    this.rightHand.onPinchUp.add(this.rightPinchUp);
    this.rightHand.onPinchDown.add(this.rightPinchDown);
    this.leftHand.onPinchUp.add(this.leftPinchUp);
    this.leftHand.onPinchDown.add(this.leftPinchDown);
    this.button.onTriggerUp.add(() => {
      PictureController.isCapturingEnabled = true;
    });
    if (this.isEditor) {
      this.createEvent("TouchStartEvent").bind(this.editorTest.bind(this));
    } else {
        var obj = this.getSceneObject();
        if (obj.getChildrenCount() > 0){
            obj.getChild(0).destroy();    
        }
    }
  }

  editorTest() {
    print("Creating Editor Scanner...");
    this.createScanner();
  }

  private leftPinchDown = () => {
    print("LEFT Pinch down");
    this.leftDown = true;
    if (this.rightDown && this.isPinchClose()) {
      this.createScanner();
    }
  };

  private leftPinchUp = () => {
    print("LEFT Pinch up");
    this.leftDown = false;
  };

  private rightPinchDown = () => {
    print("RIGHT Pinch down");
    this.rightDown = true;
    if (this.leftDown && this.isPinchClose()) {
      this.createScanner();
    }
  };

  private rightPinchUp = () => {
    print("RIGHT Pinch up");
    this.rightDown = false;
  };

  isPinchClose() {
    return (
      this.leftHand.thumbTip.position.distance(
        this.rightHand.thumbTip.position
      ) < 10
    );
  }

  createScanner() {
    if (!PictureController.isCapturingEnabled) {
      return;
    }
    var scanner = this.scannerPrefab.instantiate(this.getSceneObject());
  }

  public static enableCapturing() {
    PictureController.isCapturingEnabled = true;
    PictureController.captureCount = 0;
  }

  public static disableCapturing() {
    PictureController.isCapturingEnabled = false;
  }

  public static incrementCaptureCount() {
    PictureController.captureCount++;
    if (PictureController.captureCount >= PictureController.MAX_CAPTURES) {
      PictureController.disableCapturing();
    }
  }

  public static isCapturingActive(): boolean {
    return PictureController.isCapturingEnabled;
  }
}