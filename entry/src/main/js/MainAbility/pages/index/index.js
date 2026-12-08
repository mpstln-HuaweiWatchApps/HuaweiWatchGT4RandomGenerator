import file from '@system.file';
import prompt from '@system.prompt';
import app from '@system.app';
import vibrator from '@system.vibrator';

const STATE_FILE_URI = 'internal://app/rnd_state_v2.json';

const CHARS_DIGITS = '0123456789';
const CHARS_LOWER = 'abcdefghijklmnopqrstuvwxyz';
const CHARS_UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const CHARS_SYMBOLS = '!@#$%^&*_-+=?';

export default {
    data: {
        screen: 'main', // 'main' | 'keypad' | 'password' | 'fun' | 'history'
        lastTab: 'main',
        returnScreen: 'main',
        minVal: '1',
        maxVal: '100',
        result: '',
        noRepeatLabel: 'No repeat: OFF',
        noRepeat: false,
        usedNumbers: [],
        editingField: 'min',
        tempInput: '',
        isFreshEdit: true,
        keypadRows: [
            ['1', '2', '3'],
            ['4', '5', '6'],
            ['7', '8', '9']
        ],
        // Настройки паролей
        pwdLength: 7,
        useDigits: true,
        useLower: true,
        useUpper: true,
        useSymbols: true,
        passwordResult: '',
        // Страница 3: Монета и кубики
        funMode: 'coin',
        funResult: 'Heads',
        funSubResult: 'Coin',
        vibroEnabled: false,
        // Списки истории (10 чисел, 5 паролей, 10 бросков)
        numHistory: [],
        pwdHistory: [],
        funHistory: [],
        activeHistoryType: 'num',
        historyTitle: 'History',
        currentHistoryList: []
    },
    onInit() {
        this.loadState();
    },
    onDestroy() {
        this.saveState();
    },
    switchTab(targetTab) {
        this.screen = targetTab;
        this.lastTab = targetTab;
        this.saveState();
    },
    handleSwipe(e) {
        if (e.direction === 'left') {
            if (this.screen === 'main') {
                this.switchTab('password');
            } else if (this.screen === 'password') {
                this.switchTab('fun');
            }
        } else if (e.direction === 'right') {
            if (this.screen === 'keypad') {
                this.cancelEdit();
            } else if (this.screen === 'history') {
                this.closeHistory();
            } else if (this.screen === 'fun') {
                this.switchTab('password');
            } else if (this.screen === 'password') {
                this.switchTab('main');
            } else {
                this.saveState();
                app.terminate();
            }
        }
    },
    pushHistory(listKey, itemObj, maxItems) {
        const list = (this[listKey] || []).slice();
        const entry = {
            id: String(Date.now()) + '_' + String(Math.floor(Math.random() * 100000)),
            val: itemObj.val,
            meta: itemObj.meta || ''
        };
        list.unshift(entry);
        if (list.length > maxItems) {
            list.length = maxItems;
        }
        this[listKey] = list;
    },
    openHistory(type) {
        this.activeHistoryType = type;
        this.returnScreen = this.screen;
        if (type === 'num') {
            this.historyTitle = 'Numbers (max 10)';
            this.currentHistoryList = (this.numHistory || []).slice();
        } else if (type === 'pwd') {
            this.historyTitle = 'Passwords (max 5)';
            this.currentHistoryList = (this.pwdHistory || []).slice();
        } else {
            this.historyTitle = 'Rolls (max 10)';
            this.currentHistoryList = (this.funHistory || []).slice();
        }
        this.screen = 'history';
    },
    closeHistory() {
        this.screen = this.returnScreen;
    },
    clearCurrentHistory() {
        if (this.activeHistoryType === 'num') {
            this.numHistory = [];
        } else if (this.activeHistoryType === 'pwd') {
            this.pwdHistory = [];
        } else {
            this.funHistory = [];
        }
        this.currentHistoryList = [];
        this.saveState();
        prompt.showToast({ message: 'Cleared' });
    },
    saveState() {
        const payload = JSON.stringify({
            lastTab: this.lastTab,
            minVal: this.minVal,
            maxVal: this.maxVal,
            result: this.result,
            noRepeat: this.noRepeat,
            usedNumbers: this.usedNumbers.slice(-200),
            pwdLength: this.pwdLength,
            useDigits: this.useDigits,
            useLower: this.useLower,
            useUpper: this.useUpper,
            useSymbols: this.useSymbols,
            passwordResult: this.passwordResult,
            funMode: this.funMode,
            funResult: this.funResult,
            funSubResult: this.funSubResult,
            vibroEnabled: this.vibroEnabled,
            numHistory: this.numHistory.slice(0, 10),
            pwdHistory: this.pwdHistory.slice(0, 5),
            funHistory: this.funHistory.slice(0, 10)
        });
        file.writeText({
            uri: STATE_FILE_URI,
            text: payload
        });
    },
    loadState() {
        file.readText({
            uri: STATE_FILE_URI,
            success: (res) => {
                if (res && res.text) {
                    try {
                        const parsed = JSON.parse(res.text);
                        if (parsed.lastTab && ['main', 'password', 'fun'].indexOf(parsed.lastTab) !== -1) {
                            this.lastTab = parsed.lastTab;
                            this.screen = parsed.lastTab;
                        }
                        if (parsed.minVal !== undefined && parsed.minVal !== '') {
                            this.minVal = String(parsed.minVal);
                        }
                        if (parsed.maxVal !== undefined && parsed.maxVal !== '') {
                            this.maxVal = String(parsed.maxVal);
                        }
                        if (typeof parsed.noRepeat === 'boolean') {
                            this.noRepeat = parsed.noRepeat;
                        }
                        if (Array.isArray(parsed.usedNumbers)) {
                            this.usedNumbers = parsed.usedNumbers;
                        }
                        if (parsed.result !== undefined && parsed.result !== '') {
                            this.result = String(parsed.result);
                        }
                        if (typeof parsed.pwdLength === 'number') {
                            this.pwdLength = Math.min(16, Math.max(1, parsed.pwdLength));
                        }
                        if (typeof parsed.useDigits === 'boolean') this.useDigits = parsed.useDigits;
                        if (typeof parsed.useLower === 'boolean') this.useLower = parsed.useLower;
                        if (typeof parsed.useUpper === 'boolean') this.useUpper = parsed.useUpper;
                        if (typeof parsed.useSymbols === 'boolean') this.useSymbols = parsed.useSymbols;
                        if (parsed.passwordResult !== undefined && parsed.passwordResult !== '') {
                            this.passwordResult = String(parsed.passwordResult);
                        }
                        if (parsed.funMode) this.funMode = parsed.funMode;
                        if (parsed.funResult) this.funResult = parsed.funResult;
                        if (parsed.funSubResult) this.funSubResult = parsed.funSubResult;
                        if (typeof parsed.vibroEnabled === 'boolean') {
                            this.vibroEnabled = parsed.vibroEnabled;
                        }
                        if (Array.isArray(parsed.numHistory)) {
                            this.numHistory = parsed.numHistory.filter((x) => x && x.id);
                        }
                        if (Array.isArray(parsed.pwdHistory)) {
                            this.pwdHistory = parsed.pwdHistory.filter((x) => x && x.id);
                        }
                        if (Array.isArray(parsed.funHistory)) {
                            this.funHistory = parsed.funHistory.filter((x) => x && x.id);
                        }
                    } catch (e) {}
                }
                this.updateNoRepeatLabel();
                if (this.result === '') this.generate();
                if (this.passwordResult === '') this.generatePassword();
            },
            fail: () => {
                this.updateNoRepeatLabel();
                this.generate();
                this.generatePassword();
            }
        });
    },
    openKeypad(field) {
        this.editingField = field;
        if (field === 'min') {
            this.tempInput = this.minVal;
            this.returnScreen = 'main';
        } else if (field === 'max') {
            this.tempInput = this.maxVal;
            this.returnScreen = 'main';
        } else if (field === 'pwdLen') {
            this.tempInput = String(this.pwdLength);
            this.returnScreen = 'password';
        }
        this.isFreshEdit = true;
        this.screen = 'keypad';
    },
    pressDigit(digit) {
        const maxLen = this.editingField === 'pwdLen' ? 2 : 8;
        if (this.isFreshEdit) {
            this.tempInput = String(digit);
            this.isFreshEdit = false;
        } else {
            if (this.tempInput === '0') {
                this.tempInput = String(digit);
            } else if (this.tempInput === '-0') {
                this.tempInput = '-' + String(digit);
            } else if (this.tempInput.length < maxLen) {
                this.tempInput += String(digit);
            }
        }
    },
    pressBackspace() {
        this.isFreshEdit = false;
        if (this.tempInput.length > 1) {
            const next = this.tempInput.slice(0, -1);
            this.tempInput = (next === '-') ? '0' : next;
        } else {
            this.tempInput = '0';
        }
    },
    toggleSign() {
        if (this.editingField === 'pwdLen') return;
        this.isFreshEdit = false;
        if (this.tempInput.startsWith('-')) {
            this.tempInput = this.tempInput.slice(1) || '0';
        } else if (this.tempInput === '0' || this.tempInput === '') {
            this.tempInput = '-';
        } else {
            this.tempInput = '-' + this.tempInput;
        }
    },
    confirmEdit() {
        let num = parseInt(this.tempInput, 10);
        if (isNaN(num)) {
            num = 0;
        }

        if (this.editingField === 'pwdLen') {
            if (num < 1) num = 1;
            if (num > 16) num = 16;
            this.pwdLength = num;
            this.screen = 'password';
            this.lastTab = 'password';
            this.generatePassword();
            return;
        }
        const clean = String(num);
        if (this.editingField === 'min') {
            this.minVal = clean;
        } else {
            this.maxVal = clean;
        }
        this.usedNumbers = [];
        this.screen = 'main';
        this.lastTab = 'main';
        this.generate();
    },
    cancelEdit() {
        this.screen = this.returnScreen;
    },
    updateNoRepeatLabel() {
        if (!this.noRepeat) {
            this.noRepeatLabel = 'No repeat: OFF';
            return;
        }
        let min = parseInt(this.minVal, 10);
        let max = parseInt(this.maxVal, 10);
        if (isNaN(min)) min = 0;
        if (isNaN(max)) max = 100;
        const total = Math.abs(max - min) + 1;
        const used = this.usedNumbers.length;
        this.noRepeatLabel = 'No repeat: ' + used + ' / ' + total;
    },
    toggleNoRepeat() {
        this.noRepeat = !this.noRepeat;
        this.usedNumbers = [];
        if (this.noRepeat && this.result !== '') {
            const cur = parseInt(this.result, 10);
            if (!isNaN(cur)) {
                this.usedNumbers.push(cur);
            }
        }
        this.updateNoRepeatLabel();
        this.saveState();
    },
    generate() {
        let min = parseInt(this.minVal, 10);
        let max = parseInt(this.maxVal, 10);

        if (isNaN(min)) min = 0;
        if (isNaN(max)) max = 100;

        if (min > max) {
            const swap = min;
            min = max;
            max = swap;
            this.minVal = String(min);
            this.maxVal = String(max);
            this.usedNumbers = [];
        }

        const totalCount = max - min + 1;
        let rnd;

        if (!this.noRepeat || totalCount <= 1) {
            rnd = Math.floor(Math.random() * totalCount) + min;
        } else {
            if (this.usedNumbers.length >= totalCount) {
                this.usedNumbers = [];
                prompt.showToast({ message: 'Cycle complete' });
            }

            if (totalCount <= 500) {
                const available = [];
                for (let n = min; n <= max; n++) {
                    if (this.usedNumbers.indexOf(n) === -1) {
                        available.push(n);
                    }
                }
                const pickIdx = Math.floor(Math.random() * available.length);
                rnd = available[pickIdx];
            } else {
                let attempts = 0;
                do {
                    rnd = Math.floor(Math.random() * totalCount) + min;
                    attempts++;
                } while (this.usedNumbers.indexOf(rnd) !== -1 && attempts < 200);
            }
            this.usedNumbers.push(rnd);
        }

        this.result = String(rnd);
        this.pushHistory('numHistory', { val: this.result, meta: min + ' .. ' + max }, 10);
        this.updateNoRepeatLabel();
        this.saveState();
    },
    changePwdLength(delta) {
        const next = this.pwdLength + delta;
        if (next >= 1 && next <= 16) {
            this.pwdLength = next;
            this.generatePassword();
        }
    },
    toggleOption(key) {
        const activeCount = (this.useDigits ? 1 : 0) +
            (this.useLower ? 1 : 0) +
            (this.useUpper ? 1 : 0) +
            (this.useSymbols ? 1 : 0);
        if (this[key] && activeCount <= 1) {
            prompt.showToast({ message: 'Select at least 1 type' });
            return;
        }
        this[key] = !this[key];
        this.generatePassword();
    },
    generatePassword() {
        let pool = '';
        if (this.useDigits) pool += CHARS_DIGITS;
        if (this.useLower) pool += CHARS_LOWER;
        if (this.useUpper) pool += CHARS_UPPER;
        if (this.useSymbols) pool += CHARS_SYMBOLS;
        if (!pool) {
            pool = CHARS_LOWER;
        }
        let pwd = '';
        for (let i = 0; i < this.pwdLength; i++) {
            const idx = Math.floor(Math.random() * pool.length);
            pwd += pool.charAt(idx);
        }
        this.passwordResult = pwd;
        this.pushHistory('pwdHistory', { val: pwd, meta: this.pwdLength + ' chars' }, 5);
        this.saveState();
    },
    toggleVibro() {
        this.vibroEnabled = !this.vibroEnabled;
        this.saveState();
    },
    selectFunMode(mode) {
        this.funMode = mode;
        this.performRoll(false);
    },
    pressThrowBtn() {
        this.performRoll(true);
    },
    performRoll(withVibration) {
        if (withVibration && this.vibroEnabled) {
            try {
                vibrator.vibrate({ mode: 'short' });
            } catch (e) {}
        }
        if (this.funMode === '1d6') {
            const val = Math.floor(Math.random() * 6) + 1;
            this.funResult = String(val);
            this.funSubResult = 'Dice 1×D6';
            this.pushHistory('funHistory', { val: this.funResult, meta: '1×D6' }, 10);
        } else if (this.funMode === '2d6') {
            const d1 = Math.floor(Math.random() * 6) + 1;
            const d2 = Math.floor(Math.random() * 6) + 1;
            this.funResult = String(d1 + d2);
            this.funSubResult = '2×D6: (' + d1 + ' + ' + d2 + ')';
            this.pushHistory('funHistory', { val: this.funResult, meta: '2×D6 (' + d1 + '+' + d2 + ')' }, 10);
        } else if (this.funMode === 'd20') {
            const val = Math.floor(Math.random() * 20) + 1;
            this.funResult = String(val);
            this.funSubResult = 'Dice D20';
            this.pushHistory('funHistory', { val: this.funResult, meta: 'D20' }, 10);
        } else {
            const isHeads = Math.random() < 0.5;
            this.funResult = isHeads ? 'Heads' : 'Tails';
            this.funSubResult = 'Coin';
            this.pushHistory('funHistory', { val: this.funResult, meta: 'Coin' }, 10);
        }
        this.saveState();
    }
};