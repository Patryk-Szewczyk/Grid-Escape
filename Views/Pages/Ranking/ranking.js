const rankingTableBody = document.getElementById("rankingTableBody");
const sortButtons = document.querySelectorAll(".ranking-card__sort-button");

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

function sortRanking(sortType) {
    const rows = Array.from(rankingTableBody.querySelectorAll(".ranking-card__table-row"));

    rows.sort((firstRow, secondRow) => {
        if (sortType === "name") {
            const firstNameCell = firstRow.querySelector(".ranking-card__table-cell--name");
            const secondNameCell = secondRow.querySelector(".ranking-card__table-cell--name");
            const firstName = firstNameCell === null ? "" : firstNameCell.textContent.toLowerCase();
            const secondName = secondNameCell === null ? "" : secondNameCell.textContent.toLowerCase();
            return firstName.localeCompare(secondName, "pl", { sensitivity: "base", numeric: true });
        }

        const firstCell = firstRow.querySelector(`.ranking-card__table-cell--${sortType}`);
        const secondCell = secondRow.querySelector(`.ranking-card__table-cell--${sortType}`);
        const firstRawValue = firstCell === null ? "0" : firstCell.dataset.sortValue ?? firstCell.textContent;
        const secondRawValue = secondCell === null ? "0" : secondCell.dataset.sortValue ?? secondCell.textContent;
        const firstNumber = Number(firstRawValue);
        const secondNumber = Number(secondRawValue);
        const safeFirstNumber = Number.isNaN(firstNumber) ? 0 : firstNumber;
        const safeSecondNumber = Number.isNaN(secondNumber) ? 0 : secondNumber;
        return safeSecondNumber - safeFirstNumber;
    });

    for (let index = 0; index < rows.length; index++) {
        rankingTableBody.appendChild(rows[index]);
    }

    for (let index = 0; index < rows.length; index++) {
        const row = rows[index];
        row.classList.remove(
            "ranking-card__table-row--first",
            "ranking-card__table-row--second",
            "ranking-card__table-row--third"
        );
        const placeCell = row.querySelector(".ranking-card__table-cell--nr");
        if (placeCell !== null) {
            placeCell.textContent = index + 1;
        }
        if (index === 0) {
            row.classList.add("ranking-card__table-row--first");
        } else if (index === 1) {
            row.classList.add("ranking-card__table-row--second");
        } else if (index === 2) {
            row.classList.add("ranking-card__table-row--third");
        }
    }
}

function initializeRanking() {
    const rows = Array.from(rankingTableBody.querySelectorAll(".ranking-card__table-row"));

    for (let index = 0; index < rows.length; index++) {
        const totalTimeCell = rows[index].querySelector(".ranking-card__table-cell--total-time");
        if (totalTimeCell === null) {
            continue;
        }
        const rawMillisecondsText = totalTimeCell.textContent.trim().replace(/\s/g, "");
        const totalPlayTimeMilliseconds = Number(rawMillisecondsText);
        if (Number.isNaN(totalPlayTimeMilliseconds)) {
            totalTimeCell.dataset.sortValue = "0";
            totalTimeCell.textContent = "00:00:00";
            continue;
        }
        totalTimeCell.dataset.sortValue = String(totalPlayTimeMilliseconds);
        totalTimeCell.textContent = formatMillisecondsToTime(totalPlayTimeMilliseconds);
    }

    for (let index = 0; index < sortButtons.length; index++) {
        sortButtons[index].addEventListener("click", () => {
            const clickedButton = sortButtons[index];
            const sortType = clickedButton.dataset.sortType;
            if (sortType === undefined) {
                return;
            }
            for (let buttonIndex = 0; buttonIndex < sortButtons.length; buttonIndex++) {
                sortButtons[buttonIndex].classList.remove("ranking-card__sort-button--active");
            }
            clickedButton.classList.add("ranking-card__sort-button--active");
            sortRanking(sortType);
        });
    }

    sortRanking("best-score");
    for (let index = 0; index < sortButtons.length; index++) {
        if (sortButtons[index].dataset.sortType === "best-score") {
            sortButtons[index].classList.add("ranking-card__sort-button--active");
            break;
        }
    }
}

initializeRanking();