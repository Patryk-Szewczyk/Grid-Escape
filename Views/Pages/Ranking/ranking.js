const rankingTableBody = document.getElementById("rankingTableBody");
const sortButtons = document.querySelectorAll(".ranking-card__sort-button");

function sortRanking(sortType) {
    const rows = Array.from(rankingTableBody.querySelectorAll(".ranking-card__table-row"));

    rows.sort((firstRow, secondRow) => {
        if (sortType == "name") {
            const firstNameCell = firstRow.querySelector(".ranking-card__table-cell--name");
            const secondNameCell = secondRow.querySelector(".ranking-card__table-cell--name");
            const firstName = firstNameCell == null ? "" : firstNameCell.textContent.toLowerCase();
            const secondName = secondNameCell == null ? "" : secondNameCell.textContent.toLowerCase();
            return firstName.localeCompare(secondName, "pl", { sensitivity: "base", numeric: true });
        }

        const firstCell = firstRow.querySelector(`.ranking-card__table-cell--${sortType}`);
        const secondCell = secondRow.querySelector(`.ranking-card__table-cell--${sortType}`);
        let firstRawValue = firstCell == null ? "0" : firstCell.dataset.sortValue ?? firstCell.textContent;
        let secondRawValue = secondCell == null ? "0" : secondCell.dataset.sortValue ?? secondCell.textContent;
        if (
            firstRawValue.split(":").length == 3
            && secondRawValue.split(":").length == 3
        ) {
            firstRawValue = convertToMilliseconds(firstRawValue);
            secondRawValue = convertToMilliseconds(secondRawValue);
        } else if (
            firstRawValue.split("x").length == 2
            && secondRawValue.split("x").length == 2
        ) {
            firstRawValue = convertToNumericalMazeSize(firstRawValue);
            secondRawValue = convertToNumericalMazeSize(secondRawValue);
        }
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
        if (placeCell != null) {
            placeCell.textContent = index + 1;
        }
        if (index == 0) {
            row.classList.add("ranking-card__table-row--first");
        } else if (index == 1) {
            row.classList.add("ranking-card__table-row--second");
        } else if (index == 2) {
            row.classList.add("ranking-card__table-row--third");
        }
    }
}

function convertToNumericalMazeSize(value) {
    const parts = value.split("x");
    return Number(parts[0]) + Number(parts[1]);
}

function convertToMilliseconds(value) {
    const parts = value.split(":");
    const hours = Number(parts[0]);
    const minutes = Number(parts[1]);
    const seconds = Number(parts[2]);
    const milliseconds =
        hours * 60 * 60 * 1000 +
        minutes * 60 * 1000 +
        seconds * 1000;
    return milliseconds;
}

function initializeRanking() {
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

    const startSort = "best-score";
    sortRanking(startSort);
    for (let index = 0; index < sortButtons.length; index++) {
        if (sortButtons[index].dataset.sortType == startSort) {
            sortButtons[index].classList.add("ranking-card__sort-button--active");
            break;
        }
    }
}

initializeRanking();