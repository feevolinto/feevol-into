import { CameraArt } from "@/components/chapters/off-the-clock/CameraArt";
import { TapedPrint } from "@/components/chapters/off-the-clock/TapedPrint";
import { type Hobby, type Print, isAbout } from "@/components/chapters/off-the-clock/wall";
import { cn } from "@/lib/cn";

type InstantCameraProps = {
  /** What hangs above the camera. Nothing until it prints, if the coffee photo is hidden. */
  print?: Print;
  /** Times pressed. A new number slides a new print out. */
  presses: number;
  active: Hobby | null;
  dimOthers: boolean;
  onPress: () => void;
  className?: string;
};

/** The camera, 201 wide, with a place on the wall above it for what it prints. */
export function InstantCamera({
  print,
  presses,
  active,
  dimOthers,
  onPress,
  className,
}: InstantCameraProps) {
  const lit = print && active && isAbout(print, active);
  const state = lit ? "lit" : dimOthers ? "dimmed" : "resting";
  return (
    <div className={cn("h-[440px] w-[201px]", className)}>
      {/* It would show through a dimmed print. */}
      {!(print && state === "dimmed") && (
        <div
          aria-hidden
          className="absolute top-0 left-1.5 h-[206px] w-[176px] -rotate-3 rounded-md border-2 border-dashed border-mute"
        />
      )}
      {print && (
        <TapedPrint
          key={presses}
          print={print}
          tape="sky"
          rotation={-3}
          state={state}
          className={cn(
            "absolute top-0 left-1.5 w-[176px] text-[14px]",
            presses > 0 &&
              "duration-300 motion-safe:starting:translate-y-[250px] motion-safe:starting:scale-75 motion-reduce:starting:opacity-0",
          )}
        />
      )}
      <button
        type="button"
        aria-label="Print another photo"
        onClick={onPress}
        className="absolute inset-x-0 bottom-0 z-20 rounded-3xl transition-transform active:scale-97 pointer-fine:hover:-translate-y-1"
      >
        <CameraArt />
      </button>
      <p role="status" className="sr-only">
        {presses > 0 && print && `Printed: ${print.caption}`}
      </p>
    </div>
  );
}
