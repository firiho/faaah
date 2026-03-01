import * as vscode from 'vscode';
import * as path from 'path';
import { exec } from 'child_process';

let lastErrorTime = 0;
const DEBOUNCE_MS = 1000;
let trackedDiagnostics = new Map<string, number>();

function playSound(context: vscode.ExtensionContext, reason: string) {
    const config = vscode.workspace.getConfiguration('faaah');
    if (!config.get('enabled', true)) {
        return;
    }

    const now = Date.now();
    if (now - lastErrorTime < DEBOUNCE_MS) {
        return;
    }
    lastErrorTime = now;

    const soundPath = path.join(context.extensionPath, 'faaah.mp3');
    console.log(`[Faaah] Playing sound! Reason: ${reason}`);
    exec(`afplay "${soundPath}"`, () => {});
}

export function activate(context: vscode.ExtensionContext) {
    console.log('[Faaah] Extension active!');

    // Native VS Code API (1.86+) - fires after every terminal command completes
    if (vscode.window.onDidEndTerminalShellExecution) {
        const shellListener = vscode.window.onDidEndTerminalShellExecution((event) => {
            const config = vscode.workspace.getConfiguration('faaah');
            if (!config.get('playOnTerminalError', true)) {
                return;
            }
            // 0 = success, 130 = Ctrl+C, anything else = error
            if (event.exitCode !== undefined && event.exitCode !== 0 && event.exitCode !== 130) {
                playSound(context, `Terminal command failed (exit ${event.exitCode})`);
            }
        });
        context.subscriptions.push(shellListener);
        console.log('[Faaah] Terminal shell execution listener registered');
    }

    // Task failures (e.g. npm run build, make, etc.)
    const taskListener = vscode.tasks.onDidEndTaskProcess((event) => {
        const config = vscode.workspace.getConfiguration('faaah');
        if (!config.get('playOnTerminalError', true)) {
            return;
        }
        if (event.exitCode !== 0 && event.exitCode !== undefined) {
            playSound(context, `Task failed: ${event.execution.task.name}`);
        }
    });

    // Diagnostic errors in files (disabled by default)
    const diagnosticListener = vscode.languages.onDidChangeDiagnostics((event) => {
        const config = vscode.workspace.getConfiguration('faaah');
        if (!config.get('playOnDiagnosticError', false)) {
            return;
        }
        for (const uri of event.uris) {
            const errs = vscode.languages.getDiagnostics(uri)
                .filter(d => d.severity === vscode.DiagnosticSeverity.Error);
            const uriStr = uri.toString();
            const prev = trackedDiagnostics.get(uriStr) || 0;
            if (errs.length > prev) {
                playSound(context, `Code error in ${path.basename(uri.fsPath)}`);
            }
            trackedDiagnostics.set(uriStr, errs.length);
            if (errs.length === 0) {
                setTimeout(() => trackedDiagnostics.delete(uriStr), 3000);
            }
        }
    });

    // Manual trigger
    const playCommand = vscode.commands.registerCommand('faaah.playSound', () => {
        lastErrorTime = 0;
        playSound(context, 'Manual');
    });

    context.subscriptions.push(playCommand, diagnosticListener, taskListener);
}

export function deactivate() {}
