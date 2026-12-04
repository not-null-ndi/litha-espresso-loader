export type LithaDrink = 'espresso' | 'lungo' | 'cappuccino';

export interface LithaLoaderOptions {
    drink?: LithaDrink;
    accentColor?: string;
    machineColor?: string;
    brandTitle?: string;
    readyMessage?: string;
    closeButtonLabel?: string;
    messages?: string[];
    sound?: boolean;
    autoCloseMs?: number;
    dismissible?: boolean;
    onReady?: () => void;
    onClose?: () => void;
}

export interface LithaStartOptions extends Partial<LithaLoaderOptions> {
    indeterminate?: boolean;
}

export interface LithaCoffeeLoader {
    start: (options?: LithaStartOptions) => void;
    setProgress: (percent: number) => void;
    complete: () => void;
    stop: () => void;
    setOptions: (options: Partial<LithaLoaderOptions>) => void;
    destroy: () => void;
    getState: () => {
        isOpen: boolean;
        isReady: boolean;
        progress: number;
        options: Required<Omit<LithaLoaderOptions, 'onReady' | 'onClose'>> & {
            onReady: (() => void) | null;
            onClose: (() => void) | null;
        };
    };
}

export declare const DRINK_PRESETS: Record<
    LithaDrink,
    { label: string; liquidColor: string; cremaColor: string; cremaRatio: number; maxFillRatio: number }
>;
export declare const DEFAULT_MESSAGES: string[];
export declare function clampProgress(value: unknown): number;
export declare function resolveOptions(opts?: LithaLoaderOptions): LithaLoaderOptions;
export declare function createCoffeeLoader(options?: LithaLoaderOptions): LithaCoffeeLoader;
