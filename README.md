# Video Speed Control

Chrome extension that changes the speed of any video

## Install

1. Download the `.zip` from [Releases](https://github.com/alexhool/Video-Speed-Extension/releases/latest) and unzip it
2. Turn on Developer mode in `chrome://extensions`
3. Click Load unpacked and select the unzipped folder

## Settings

In the extension's popup:

- `Increase speed`, `Decrease speed`, `Reset speed`: click, then press a key, Esc cancels. Defaults are `]`, `[` and `\`
- `Speed step`: speed change per key press
- `Remember speed`: new videos start at the last speed set with the extension instead of the site's default
- `Always show speed`: keeps the speed on the video instead of showing it after each change

## Notes

- Keys change the playing video, or the largest one if none is playing
- Keys do nothing while typing or with Ctrl, Alt or Meta held
- Embedded players need a click inside them first

## License

GPL-3.0-or-later
