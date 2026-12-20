const path = require('path');
const { fs, log, util } = require('vortex-api');

//Specify all the information about the game
const GAME_ID = 'greenhell'; // Nexus Mods domain for the game. e.g. nexusmods.com/greenhell
const STEAMAPP_ID = '815370'; //Steam Application ID, you can get this from https://steamdb.info/apps/

const GAME_NAME = "Green Hell";
const GAME_LOGO = "gameart.png"; //logo for the game, should be in the same folder as this index.js file
const GAME_STRING = "GH"; //string for exe and data folder (seem to always match)
const GAME_STRING_ALT = GAME_STRING; //!CHANGE THIS IF IT DOESN'T MATCH
const EXEC = `${GAME_STRING}.exe`;

const DATA_FOLDER_DEFAULT = `${GAME_STRING}_Data`;


//Data to determine BepinEx versions and URLs
const BEPINEX_FOLDER = "BepInEx";
const BEPINEX_ARCHITECTURE = 'x64';
const BEPINEX_VERSION = '5.4.23.5';
const BEPINEX_BUILD = 'unitymono'; // 'mono' or 'il2cpp' - check for "il2cpp_data" folder

function main(context) {
	//This is the main function Vortex will run when detecting the game extension.
	context.requireExtension('modtype-bepinex');
	context.once(() => {
		// The context.once higher-Order function ensures that we only call items
		//  within this code block ONCE which makes it a perfect block to initialize
		//  functionality; which is why we've added the BepInEx registration function
		//  here - but theoretically you could do this during the game extension's
		//  setup functor too.
		if (context.api.ext.bepinexAddGame !== undefined) {
			context.api.ext.bepinexAddGame({
				gameId: GAME_ID,
				autoDownloadBepInEx: true,
				architecture: BEPINEX_ARCHITECTURE,
				bepinexVersion: BEPINEX_VERSION,
				forceGithubDownload: true, // <--- This will force Vortex to download directly from Github
				unityBuild: BEPINEX_BUILD,
			})
		}
	})
	context.registerGame({
		id: GAME_ID,
		name: GAME_NAME,
		mergeMods: true,
		queryPath: findGame,
		supportedTools: [],
		queryModPath: () => '',
		logo: GAME_LOGO,
		executable: () => EXEC,
		requiredFiles: [
			EXEC,
			'UnityPlayer.dll',
		],
		setup: prepareForModding,
		environment: {
			SteamAPPId: STEAMAPP_ID,
		},
		details: {
			stopPatterns: [
				`(^|/)${DATA_FOLDER_DEFAULT}(/|$)`,
				'(^|/).*\\.([^.]+)$'
			],
		},
	});
	
	
	return true;
}

function findGame() {
	return util.GameStoreHelper.findByAppId([STEAMAPP_ID])
	.then(game => game.gamePath);
}

function prepareForModding(discovery) {
	return fs.ensureDirWritableAsync(path.join(discovery.path, BEPINEX_FOLDER));
}

module.exports = {
	default: main,
};