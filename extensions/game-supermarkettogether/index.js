const path = require('path');
const { fs, util } = require('vortex-api');

// ============================================================================
// CONFIG
// ============================================================================

//Specify all the information about the game
const GAME_ID = 'supermarkettogether';
const STEAMAPP_ID = '2709570';

const GAME_NAME = 'Supermarket Together';
const GAME_LOGO = 'gameart.png';
const GAME_STRING = "Supermarket Together"; //string for exe and data folder (seem to always match)
const GAME_EXE = `${GAME_STRING}.exe`;
const DATA_FOLDER_DEFAULT = `${GAME_STRING}_Data`;

const REQUIRED_FILES = [GAME_EXE, 'UnityPlayer.dll'];

// BepInEx
const BEPINEX_DIR = 'BepInEx';
const BEPINEX_PLUGINS_DIR = path.join(BEPINEX_DIR, 'plugins');
const BEPINEX_ARCHITECTURE = 'x64';
const BEPINEX_VERSION = '5.4.23.5';
const BEPINEX_BUILD = 'unitymono'; // 'mono' or 'il2cpp' - check for "il2cpp_data" folder
const BEPINEX_CONFIG = {
  autoDownloadBepInEx: true,
  architecture: BEPINEX_ARCHITECTURE,
  bepinexVersion: BEPINEX_VERSION,
  forceGithubDownload: true,
  unityBuild: BEPINEX_BUILD,
};

// CustomProducts
const CUSTOM_PRODUCTS_NAME = 'CustomProducts';
const CUSTOM_PRODUCTS_DLL = `${CUSTOM_PRODUCTS_NAME}.dll`;
const CUSTOM_PRODUCTS_DATA_DIR = path.join(BEPINEX_PLUGINS_DIR, CUSTOM_PRODUCTS_NAME, 'Products');
const DATA_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.json', '.txt', '.asset', '.bytes', '.xml']);

// Mod type và installer
const MODTYPE_CUSTOM_PRODUCT = 'smt-custom-product';
const MODTYPE_NAME = 'CustomProducts Data Mod';
const MODTYPE_PRIORITY = 25;
const INSTALLER_ID = 'smt-mod-installer';
const INSTALLER_PRIORITY = 50;

// ============================================================================
// HÀM HỖ TRỢ
// ============================================================================

const extOf = (file) => path.extname(file).toLowerCase();
const isDll = (file) => extOf(file) === '.dll';
const isDataFile = (file) => DATA_EXTENSIONS.has(extOf(file));
const isFile = (file) => !file.endsWith('/') && !file.endsWith(path.sep);
const copy = (source, destination) => ({ type: 'copy', source, destination });

function findGame() {
  return util.GameStoreHelper.findByAppId([STEAMAPP_ID]).then((game) => game.gamePath);
}

function getGamePath(api) {
  return util.getSafe(api.getState(), ['settings', 'gameMode', 'discovered', GAME_ID, 'path'], '');
}

async function prepareForModding(discovery) {
  // Tạo thư mục Products sẽ tạo luôn các thư mục cha (BepInEx, plugins, ...)
  await fs.ensureDirWritableAsync(path.join(discovery.path, CUSTOM_PRODUCTS_DATA_DIR));
}

// ============================================================================
// INSTALLER
// ============================================================================

function testSupportedContent(files, gameId) {
  const supported = gameId === GAME_ID
    && files.filter(isFile).some((f) => isDll(f) || isDataFile(f));
  return Promise.resolve({ supported, requiredFiles: [] });
}

// Mod DLL: bỏ cấu trúc thư mục, chỉ lấy file .dll (đích tính từ BepInEx/plugins)
function dllInstructions(dlls) {
  return dlls.map((source) => {
    const fileName = path.basename(source);
    const isCustomProducts = fileName.toLowerCase() === CUSTOM_PRODUCTS_DLL.toLowerCase();
    return copy(source, isCustomProducts ? path.join(CUSTOM_PRODUCTS_NAME, fileName) : fileName);
  });
}

// Mod dữ liệu: giữ cấu trúc thư mục (đích tính từ thư mục gốc của game)
function dataInstructions(files) {
  return [
    ...files.map((source) =>
      copy(source, path.join(CUSTOM_PRODUCTS_DATA_DIR, source.replace(/\\/g, '/')))),
    { type: 'setmodtype', value: MODTYPE_CUSTOM_PRODUCT },
  ];
}

function installContent(files) {
  const allFiles = files.filter(isFile);
  const dlls = allFiles.filter(isDll);
  const instructions = dlls.length > 0 ? dllInstructions(dlls) : dataInstructions(allFiles);
  return Promise.resolve({ instructions });
}

// ============================================================================
// MAIN
// ============================================================================

function main(context) {
  context.requireExtension('modtype-bepinex');

  context.once(() => {
    context.api.ext.bepinexAddGame?.({ gameId: GAME_ID, ...BEPINEX_CONFIG });
  });

  context.registerGame({
    id: GAME_ID,
    name: GAME_NAME,
    mergeMods: true,
    queryPath: findGame,
    supportedTools: [],
    queryModPath: () => BEPINEX_PLUGINS_DIR,
    logo: GAME_LOGO,
    executable: () => GAME_EXE,
    requiredFiles: REQUIRED_FILES,
    setup: prepareForModding,
    environment: { SteamAPPId: STEAMAPP_ID },
    details: {
      stopPatterns: [`(^|/)${DATA_FOLDER_DEFAULT}(/|$)`],
    },
  });

  context.registerModType(
    MODTYPE_CUSTOM_PRODUCT,
    MODTYPE_PRIORITY,
    (gameId) => gameId === GAME_ID,
    () => getGamePath(context.api),
    (instructions) => Promise.resolve(
      instructions.some((i) => i.type === 'setmodtype' && i.value === MODTYPE_CUSTOM_PRODUCT)),
    { name: MODTYPE_NAME, mergeMods: true },
  );

  context.registerInstaller(INSTALLER_ID, INSTALLER_PRIORITY, testSupportedContent, installContent);

  return true;
}

module.exports = { default: main };