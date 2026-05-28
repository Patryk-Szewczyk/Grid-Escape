const rankingTableBody = document.getElementById("rankingTableBody");
const sortButtons = document.querySelectorAll(".ranking-card__sort-button");

function getRows() {
    return Array.from(rankingTableBody.querySelectorAll(".ranking-card__table-row"));
}

function getCellText(row, cellClassName) {
    const cell = row.querySelector(cellClassName);
    if (cell === null) {
        return "";
    }
    return cell.textContent.trim();
}

function getCellNumber(row, cellClassName) {
    const text = getCellText(row, cellClassName);
    const normalizedText = text.replace(/\s/g, "");
    const number = Number(normalizedText);
    if (Number.isNaN(number)) {
        return 0;
    }
    return number;
}

function formatMillisecondsToTime(milliseconds) {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const formattedHours = String(hours).padStart(2, "0");
    const formattedMinutes = String(minutes).padStart(2, "0");
    const formattedSeconds = String(seconds).padStart(2, "0");
    return `${formattedHours}:${formattedMinutes}:${formattedSeconds}`;
}

function renderTotalPlayTimes() {
    const rows = getRows();
    for (let index = 0; index < rows.length; index++) {
        const row = rows[index];
        const totalTimeCell = row.querySelector(".ranking-card__table-cell--total-time");
        if (totalTimeCell === null) {
            continue;
        }
        const totalPlayTimeMilliseconds = Number(row.dataset.totalPlayTime);
        if (Number.isNaN(totalPlayTimeMilliseconds)) {
            totalTimeCell.textContent = "00:00:00";
            continue;
        }
        totalTimeCell.textContent = formatMillisecondsToTime(totalPlayTimeMilliseconds);
    }
}

function getSortValue(row, sortType) {
    if (sortType === "name") {
        return getCellText(row, ".ranking-card__table-cell--name").toLowerCase();
    }
    if (sortType === "completedMazes") {
        return getCellNumber(row, ".ranking-card__table-cell--finished-mazes");
    }
    if (sortType === "totalScore") {
        return getCellNumber(row, ".ranking-card__table-cell--total-score");
    }
    if (sortType === "bestScore") {
        return getCellNumber(row, ".ranking-card__table-cell--best-score");
    }
    if (sortType === "totalPlayTime") {
        const totalPlayTimeMilliseconds = Number(row.dataset.totalPlayTime);
        if (Number.isNaN(totalPlayTimeMilliseconds)) {
            return 0;
        }
        return totalPlayTimeMilliseconds;
    }
    return 0;
}

function compareRows(firstRow, secondRow, sortType) {
    const firstValue = getSortValue(firstRow, sortType);
    const secondValue = getSortValue(secondRow, sortType);
    if (sortType === "name") {
        return firstValue.localeCompare(secondValue);
    }
    return secondValue - firstValue;
}

function clearPodiumClasses(rows) {
    for (let index = 0; index < rows.length; index++) {
        rows[index].classList.remove(
            "ranking-card__table-row--first",
            "ranking-card__table-row--second",
            "ranking-card__table-row--third"
        );
    }
}

function updatePlaces(rows) {
    for (let index = 0; index < rows.length; index++) {
        const placeCell = rows[index].querySelector(".ranking-card__table-cell--nr");
        if (placeCell === null) {
            continue;
        }
        placeCell.textContent = index + 1;
        if (index === 0) {
            rows[index].classList.add("ranking-card__table-row--first");
        } else if (index === 1) {
            rows[index].classList.add("ranking-card__table-row--second");
        } else if (index === 2) {
            rows[index].classList.add("ranking-card__table-row--third");
        }
    }
}

function setActiveSortButton(clickedButton) {
    for (let index = 0; index < sortButtons.length; index++) {
        sortButtons[index].classList.remove("ranking-card__sort-button--active");
    }
    clickedButton.classList.add("ranking-card__sort-button--active");
}

function sortRanking(sortType) {
    const rows = getRows();
    rows.sort((firstRow, secondRow) => {
        return compareRows(firstRow, secondRow, sortType);
    });
    clearPodiumClasses(rows);
    for (let index = 0; index < rows.length; index++) {
        rankingTableBody.appendChild(rows[index]);
    }
    updatePlaces(rows);
}

function initializeRanking() {
    renderTotalPlayTimes();
    for (let index = 0; index < sortButtons.length; index++) {
        sortButtons[index].addEventListener("click", () => {
            const sortType = sortButtons[index].dataset.sortType;

            setActiveSortButton(sortButtons[index]);
            sortRanking(sortType);
        });
    }
    sortRanking("bestScore");
    for (let index = 0; index < sortButtons.length; index++) {
        if (sortButtons[index].dataset.sortType === "bestScore") {
            sortButtons[index].classList.add("ranking-card__sort-button--active");
            break;
        }
    }
}

initializeRanking();