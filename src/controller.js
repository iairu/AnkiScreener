const { remote } = require("electron");
const Screenshot = require("screenshot-desktop");
const Clipper = require("image-clipper");
import { guaranteeNewLine, readTextFile, writeImgBase64File, writeTextFile } from "./fsman";
import { assignSelections, screenshotDone, screenshotStart, startCapturing, stopCapturing, getCsvPath, setCsvPath, getTags, notify, getScreenshotElm, getQAmode, getQAaffixes, clearAllSelections, addRecentFile, incrementCardsCreated, settings, notifyError, notifySuccess, notifyWarning, openExportPreview } from "./store";
import { ErrorLogger, ErrorCodes, Validators, retryAsync } from "./utils";



// APP MANAGEMENT (restartApp, exitApp, devTools)

export function restartApp() {
    remote.app.relaunch();
    exitApp();
}

export function exitApp() {
    unregisterGlobalKeybinds();
    remote.app.exit();
}

export function devTools() {
    remote.getCurrentWindow().webContents.openDevTools();
}

export function clearAll() {
    // Get settings to check if confirmation is needed
    let shouldConfirm = true;
    settings.subscribe(s => shouldConfirm = s.confirmDestructive)();

    if (shouldConfirm) {
        const result = remote.dialog.showMessageBoxSync(remote.getCurrentWindow(), {
            type: 'warning',
            buttons: ['Clear All', 'Cancel'],
            defaultId: 1,
            title: 'Clear All Selections',
            message: 'Are you sure you want to clear all selections and groups?',
            detail: 'This action cannot be undone.'
        });

        if (result === 0) { // Clear All button
            clearAllSelections();
        }
    } else {
        clearAllSelections();
    }
}



// GLOBAL KEYBINDS (register, unregister)

export function registerGlobalKeybinds() {
    remote.globalShortcut.register("Tab", startCapturing);
    remote.globalShortcut.register("ESC", stopCapturing);
}

export function unregisterGlobalKeybinds() {
    remote.globalShortcut.unregisterAll();
}



// SCREENSHOT (captureScreenshot, cropScreenshot)

export async function captureScreenshot() {
    try {
        screenshotStart();
        // Retry screenshot with backoff
        const imgBuffer = await retryAsync(async () => {
            return await Screenshot();
        }, 3, 500);

        screenshotDone();
        return imgBuffer.toString("base64");
    } catch (error) {
        screenshotDone();
        ErrorLogger.log(error, 'captureScreenshot');
        notifyError('Failed to capture screenshot. Please try again.');
        throw new Error('Screenshot capture failed');
    }
}

function cropSaveScreenshot(imgElm, shot, filePathBase, fileNameBase, pathDelimiter, imageQuality) {
    let fileName = fileNameBase + "_" + Date.now() + "_" + Math.floor(Math.random()*10000) + ".png";
    let filePath = filePathBase + pathDelimiter + fileName;

    // element to b64 png
    let dataURL = Clipper(imgElm)
    .quality(imageQuality || 80)
    .crop(shot.x1, shot.y1, shot.x2 - shot.x1, shot.y2 - shot.y1)
    .toDataURL((dataURL)=>{
        notify(dataURL,true);
        return dataURL;
    });

    // b64 png to file
    writeImgBase64File(filePath,dataURL);

    return fileName;
}



// EXPORT (setSavePath, createCardEntry, exportSelections)

export function pathArray(path) {
    let tree = path.split("\\");
    if (tree.length === 1) { // splitting didn't work because non-windows routes
        tree = path.split("/");
    }
    return tree;
}

export function shortPathFileName(path) {
    let tree = pathArray(path);
    return tree[tree.length - 1].split(".anki.csv")[0];
}

export async function setSavePath() {
    let win = remote.getCurrentWindow();
    remote.dialog.showSaveDialog(win,{
        filters: [{
            name: "Anki CSV",
            extensions: ["anki.csv"]
        }]
    })
    .then(result=>{return result.filePath;})
    .then(path=>{
        if (path !== "" && path !== undefined) {
            setCsvPath(path);
            addRecentFile(path);
            notify("Save path selected", false, 1500);
        }
        win.focus(); // focus lost on main window workaround
    });
}

function createCardEntry(prefix,imgPath,suffix) {
    // settings
    return "\"" + (prefix ? prefix + "<br>" : "") + "<img src=\'" + imgPath + "\'>" + (suffix ? "<br>" + suffix : "") + "\"";
}

function createCSV(groups,screenshotElm,csvPathNoName,csvNameNoExt,pathDelimiter,columnDelimiter,rowDelimiter,imageQuality) {
    // figure out how many rows there should be
    let maxShots = 0;
    groups.forEach(group => {
        maxShots = (group.children.length > maxShots) ? group.children.length : maxShots;
    })

    // each shot defines a row, each group defines a column
    let csv = "";
    for(let row = 0; row < maxShots; row++) {
        for(let column = 0; column < groups.length; column++) {
            // add the shot into the column number g for row number i if it exists
            if (groups[column].children.length - 1 >= row) {
                csv += createCardEntry(
                    groups[column].prefix,
                    cropSaveScreenshot(
                        screenshotElm,
                        groups[column].children[row],
                        csvPathNoName,
                        csvNameNoExt,
                        pathDelimiter,
                        imageQuality
                    ),
                    groups[column].suffix
                );
                // prefix, suffix come from group entry, shot transform info is read from groups[column].children[row]
            }

            // end column if more follow else end row
            if (column < groups.length - 1)
                csv += columnDelimiter;
            else
                csv += rowDelimiter;
        }
    }

    return csv;
}

function createCSVQA(questions,answers,affixes,screenshotElm,csvPathNoName,csvNameNoExt,pathDelimiter,columnDelimiter,rowDelimiter,imageQuality) {
    // each question defines a row & column, each answer defines a second column
    let csv = "";
    for(let row = 0; row < questions.length; row++) {
        // add question column
        csv += createCardEntry(
            affixes.question.prefix,
            cropSaveScreenshot(
                screenshotElm,
                questions[row],
                csvPathNoName,
                csvNameNoExt,
                pathDelimiter,
                imageQuality
            ),
            affixes.question.suffix
        );

        if (answers.length > row) {
            // end prev. column
            csv += columnDelimiter;
            // add answer column
            csv += createCardEntry(
                affixes.answer.prefix,
                cropSaveScreenshot(
                    screenshotElm,
                    answers[row],
                    csvPathNoName,
                    csvNameNoExt,
                    pathDelimiter,
                    imageQuality
                ),
                affixes.answer.suffix
            );
        }

        // end row
        csv += rowDelimiter;
    }

    return csv;
}

// Preview export before actually exporting
export function previewExport() {
    try {
        const QA = getQAmode();
        const { groups, shots } = assignSelections(QA);

        // Validate selections
        if (!shots.length) {
            notifyWarning("You don't have any selections.\nDrag left mouse button to make some.");
            return;
        }

        if (!groups.length) {
            notifyWarning("You don't have any groups.\nDrag right mouse button around selections to make some.");
            return;
        }

        // Validate CSV path
        const csvPath = getCsvPath();
        if (!Validators.isValidPath(csvPath)) {
            notifyWarning("No save path provided.");
            return;
        }

        // Open preview modal
        openExportPreview({ groups, shots, csvPath });
    } catch (error) {
        ErrorLogger.log(error, 'previewExport');
        notifyError('Failed to generate export preview');
    }
}

export async function exportSelections() {
    try {
        const columnDelimiter = ";";
        const rowDelimiter = "\r\n";
        const pathDelimiter = "/";

        // Get image quality from settings with validation
        let imageQuality = 80;
        settings.subscribe(s => imageQuality = s.imageQuality)();
        if (!Validators.isValidImageQuality(imageQuality)) {
            notifyWarning('Invalid image quality, using default (80)');
            imageQuality = 80;
        }

        const QA = getQAmode();
        const { groups, shots } = assignSelections(QA);

        // Validate inputs
        if (!shots.length) {
            notifyWarning("You don't have any selections.");
            return;
        }

        if (!groups.length) {
            notifyWarning("You don't have any groups.");
            return;
        }

        const csvPath = getCsvPath();
        if (!Validators.isValidPath(csvPath)) {
            notifyWarning("No save path provided.");
            return;
        }

        // get different parts of the save path for later processing
        let csvNameNoExt = shortPathFileName(csvPath);
        let csvPathNoName = pathArray(csvPath);
        csvPathNoName.pop();
        csvPathNoName = csvPathNoName.join(pathDelimiter);

        // obtain and prepare existing/empty CSV data from saved file
        let existingCSV;
        try {
            existingCSV = guaranteeNewLine(readTextFile(csvPath), rowDelimiter.split(""));
        } catch (error) {
            ErrorLogger.log(error, 'readCSV');
            notifyWarning('Could not read existing CSV, creating new file');
            existingCSV = "";
        }

        // get the screenshot element for further processing
        let screenshotElm = getScreenshotElm();
        if (!screenshotElm || screenshotElm === undefined) {
            notifyError("Screenshot element not found. Please try again.");
            ErrorLogger.log(new Error('Screenshot element undefined'), 'exportSelections');
            return;
        }

        // generate different CSV depending on whether QA (questions&answers) mode is active
        let appendCSV;
        try {
            appendCSV = QA ?
                createCSVQA(shots, groups, getQAaffixes(), screenshotElm, csvPathNoName, csvNameNoExt, pathDelimiter, columnDelimiter, rowDelimiter, imageQuality) :
                createCSV(groups, screenshotElm, csvPathNoName, csvNameNoExt, pathDelimiter, columnDelimiter, rowDelimiter, imageQuality);
        } catch (error) {
            ErrorLogger.log(error, 'createCSV');
            notifyError('Failed to create CSV data. Please check your selections.');
            return;
        }

        // add tags to each row except last empty line
        let tags = getTags();
        if (tags !== "") {
            tags = Validators.sanitizeString(tags, 500);
            let a = appendCSV.split(rowDelimiter).map(row => row + columnDelimiter + "\"" + tags + "\"");
            a.pop();
            a.push("");
            appendCSV = a.join(rowDelimiter);
        }

        // Count cards created
        const cardsCreated = QA ? shots.length : groups.reduce((total, group) => total + group.children.length, 0);

        // Write to file
        try {
            writeTextFile(csvPath, existingCSV + appendCSV);
            notifySuccess((existingCSV.length ? "Appended to" : "Created") + " the CSV table\n" + cardsCreated + " cards created!");

            // Track statistics
            addRecentFile(csvPath);
            incrementCardsCreated(cardsCreated);

            stopCapturing();
        } catch (error) {
            ErrorLogger.log(error, 'writeCSV');
            notifyError('Failed to write CSV file. Check permissions and disk space.');
        }
    } catch (error) {
        ErrorLogger.log(error, 'exportSelections');
        notifyError('Export failed. Please try again or check error logs.');
    }
}