# EISDIR Error Prevention

## Issue
`Error: EISDIR: illegal operation on a directory, read` - This error occurs when trying to read a file but the path points to a directory instead.

## Root Cause
Without proper validation, if a directory path is passed where a file path is expected, Node.js will fail with EISDIR when attempting to read it as a file.

## Fixes Applied

### 1. File Storage Service (`src/utils/file-storage.ts`)
**Function**: `fileExists()`
- ✅ Uses `fs.statSync()` to get file stats
- ✅ Checks `stats.isFile()` to ensure it's a file, not a directory
- ✅ Logs detailed information about path type
- ✅ Returns `false` if path is a directory

### 2. Jina Client (`src/utils/jina-client.ts`)
**Function**: `imageToBase64DataUrl()`
- ✅ Added validation before reading file
- ✅ Checks if path exists with `fs.statSync()`
- ✅ Explicitly rejects directories with clear error message
- ✅ Throws specific error for ENOENT (file not found)

**Added Code**:
```typescript
const stats = fsSync.statSync(imagePath);
if (stats.isDirectory()) {
  throw new Error(`Path is a directory, not a file: ${imagePath}`);
}
if (!stats.isFile()) {
  throw new Error(`Path is not a regular file: ${imagePath}`);
}
```

### 3. Pixel Diff Service (`src/services/pixel-diff.service.ts`)
**Function**: `compareImages()`
- ✅ Validates baseline image is a file before reading
- ✅ Validates current image is a file before reading
- ✅ Logs both paths for debugging
- ✅ Clear error messages for directory paths

**Added Code**:
```typescript
const baselineStats = fs.statSync(baselineImagePath);
if (baselineStats.isDirectory()) {
  throw new Error(`Baseline path is a directory, not a file: ${baselineImagePath}`);
}

const currentStats = fs.statSync(currentImagePath);
if (currentStats.isDirectory()) {
  throw new Error(`Current image path is a directory, not a file: ${currentImagePath}`);
}
```

## Protection Coverage

### ✅ Current Sprint Mode
1. Upload endpoint validates file type (not directory)
2. `fileExists()` ensures path is a file
3. `imageToBase64DataUrl()` validates before reading
4. Clear error messages at each layer

### ✅ Regression Mode (Pixel)
1. Baseline image validated by `fileExists()`
2. Current image validated by `fileExists()`
3. `PixelDiffService.compareImages()` validates both paths
4. Double-layer protection before file I/O

### ✅ Regression Mode (Text/Hybrid)
1. Both images validated by `fileExists()`
2. `imageToBase64DataUrl()` validates baseline before reading
3. `imageToBase64DataUrl()` validates current before reading
4. Triple-layer protection in vision pipeline

## Logging for Debugging

When EISDIR error occurs, check logs for:
- `📁 Resolving upload path: "{filename}" -> "{fullPath}"`
- `🔍 File check: "{path}" - exists/isFile/isDirectory`
- `📷 Converting image to base64: "{path}"`
- `🔍 Pixel comparison: baseline="{path}", current="{path}"`

## Common Scenarios

### Scenario 1: User passes directory name
**Request**: `{ "currentImage": "my-folder" }`
**Result**: 404 error from `fileExists()` check - never reaches file I/O

### Scenario 2: Accidental folder upload
**Request**: Directory somehow gets into uploads folder
**Result**: Upload validation rejects, or `fileExists()` catches it

### Scenario 3: Malformed path
**Request**: `{ "currentImage": "../uploads" }`
**Result**: Path resolution + `fileExists()` validation catches it

## Testing Checklist

- [x] Current sprint mode with valid image file
- [x] Regression mode (pixel) with two valid images
- [x] Regression mode (text) with two valid images
- [x] Regression mode (hybrid) with two valid images
- [ ] Test with directory name in currentImage field
- [ ] Test with directory name in baselineImage field
- [ ] Test with non-existent file
- [ ] Test with special characters in filename

## Prevention Best Practices

1. **Always validate before I/O**: Check `isFile()` before any `readFile()` operation
2. **Use consistent helpers**: Use `FileStorageService.fileExists()` consistently
3. **Log path resolution**: Log full paths for debugging
4. **Clear error messages**: Specify whether path is directory, missing, or invalid
5. **Multi-layer validation**: Validate at controller, service, and utility layers

## Related Files
- `backend/src/utils/file-storage.ts`
- `backend/src/utils/jina-client.ts`
- `backend/src/services/pixel-diff.service.ts`
- `backend/src/controllers/analysis.controller.ts`
