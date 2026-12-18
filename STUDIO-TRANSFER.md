# Image Studio ↔ MindHolt Mock

The explicit **Send to Mock** action on the Image workspace transfers only the selected, applied file. **Send to Image Studio** renders the current Mock frame as a PNG at its planned export scale. This does not send a project, other images in the batch or a recording. The ordinary navigation links do not transfer files.

Both applications are independently deployable. The version 1 transport lives in `src/lib/studio-transfer.ts` in Mock and `src/utils/studio-transfer.ts` in Image. Keep these modules identical. From the workspace root, compare them with `cmp mindholt-mock/src/lib/studio-transfer.ts mindholt-img/src/utils/studio-transfer.ts`.

| Mock | Image Studio |
| --- | --- |
| https://mock.mindholt.com | https://img.mindholt.com |
| http://127.0.0.1:15434 | http://127.0.0.1:15430 |
| http://127.0.0.1:15433 | http://127.0.0.1:15432 |

1. A direct button click opens the paired origin in a new window. The only URL marker is `/#image-studio` on Mock or `/#mock` on Image. Mock skips automatic project restoration for this import. A browser policy that removes the opener prevents the transfer.
2. Once mounted, the recipient sends `mindholt:image:ready:1` to its opener. Each side verifies the exact paired origin and window handle. Only the sender's file and a return message port accompany `mindholt:image:file:1`.
3. The recipient accepts one PNG, JPEG or WebP File up to 32 MiB. It checks the declared type and file signature, disconnects its opener and clears the URL marker. Import success or failure is acknowledged over the port. A 45-second timeout ends an uncompleted transfer. If pop-ups are unavailable, use manual export and import.
4. The transport has no backend and does not persist payloads. Mock's normal local recent-design storage may retain an imported image. The source window remains open.
