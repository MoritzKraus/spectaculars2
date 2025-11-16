import { SIK } from "SpectaclesInteractionKit.lspkg/SIK";
import { BaseButton } from "SpectaclesUIKit.lspkg/Scripts/Components/Button/BaseButton";

@component
export class PictureController extends BaseScriptComponent {
  @input scannerPrefab: ObjectPrefab;

  @input 
  private button : BaseButton;

  @input
  counterText : Text;

  @input
  @label("Disable Sound")
  private disableSound: AudioTrackAsset;

  private audioComponent: AudioComponent;
  private captureCount: number = 0;
  private isCapturingEnabled: boolean = false;
  private readonly MAX_CAPTURES: number = 5;
  private static instance: PictureController = null;

  private isEditor = global.deviceInfoSystem.isEditor();

  private rightHand = SIK.HandInputData.getHand("right");
  private leftHand = SIK.HandInputData.getHand("left");

  private leftDown = false;
  private rightDown = false;

  onAwake() {
    PictureController.instance = this;
    this.audioComponent = this.getSceneObject().createComponent("AudioComponent");
    this.rightHand.onPinchUp.add(this.rightPinchUp);
    this.rightHand.onPinchDown.add(this.rightPinchDown);
    this.leftHand.onPinchUp.add(this.leftPinchUp);
    this.leftHand.onPinchDown.add(this.leftPinchDown);
    this.button.onTriggerUp.add(() => {
        // Create a delayed callback event with 2 second delay
        const delayedEvent = this.createEvent("DelayedCallbackEvent");
        delayedEvent.reset(38.0); // 2 seconds delay
        delayedEvent.bind(() => {
          this.enableCapturing();
        });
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
    if (!this.isCapturingEnabled) {
      return;
    }
    var scanner = this.scannerPrefab.instantiate(this.getSceneObject());
  }

  public enableCapturing() {
    this.isCapturingEnabled = true;
    this.captureCount = 0;
    this.updateCounterText();
  }

  public disableCapturing() {
    this.isCapturingEnabled = false;
    
    if (this.disableSound && this.audioComponent) {
      this.audioComponent.audioTrack = this.disableSound;
      this.audioComponent.play(1);
    }
  }

  public incrementCaptureCount() {
    this.captureCount++;
    this.updateCounterText();
    if (this.captureCount >= this.MAX_CAPTURES) {
      this.disableCapturing();
    }
  }

  public isCapturingActive(): boolean {
    return this.isCapturingEnabled;
  }

  public static getInstance(): PictureController {
    return PictureController.instance;
  }

  private updateCounterText() {
    this.counterText.text = "Identify 5 objects in the environement by pinching them and saying them out loud. Identified " + this.captureCount + " objects";
  }
}