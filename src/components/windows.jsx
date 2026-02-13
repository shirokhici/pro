const Windows = function () {
    window.addEventListener("chemicalLoaded", async () => {
        setTimeout(async () => {
            for (let tab of this.tabs) {
                if (
                    tab.hasOwnProperty("url") &&
                    !tab.hasOwnProperty("iframe")
                ) {
                    tab.iframe = await this.createIFrame(tab);
                }
            }
        }, 100);
    });
    return (
        <div
            bind:this={use(this.windows)}
            class="fixed top-0 right-0 bg-Crust w-full h-[calc(100%_-_4.25rem)] flex flex-col justify-center items-center select-none overflow-hidden iframe-transitions"
        >
            <div
                class="block h-full w-full relative flex flex-col justify-center"
                class:hidden={use(this.currentHasURL)}
            >
                <div class="text-center select-none opacity-50">
                    {/* Content Removed */}
                </div>
            </div>
        </div>
    );
};

export default Windows;