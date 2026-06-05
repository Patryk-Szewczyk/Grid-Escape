const profileTableBody = document.getElementById("profileTableBody");
const profileSortButtons = document.querySelectorAll(".profile-card__sort-button");

function sortProfileMazeRuns(sortType) {
    const rows = Array.from(profileTableBody.querySelectorAll(".profile-card__table-row"));
   
    rows.sort((firstRow, secondRow) => {
        const firstCell = firstRow.querySelector(`.profile-card__table-cell--${sortType}`);
        const secondCell = secondRow.querySelector(`.profile-card__table-cell--${sortType}`);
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
        profileTableBody.appendChild(rows[index]);
    }

    for (let index = 0; index < rows.length; index++) {
        const row = rows[index];
        row.classList.remove(
            "profile-card__table-row--first",
            "profile-card__table-row--second",
            "profile-card__table-row--third"
        );
        const placeCell = row.querySelector(".profile-card__table-cell--nr");
        if (placeCell != null) {
            placeCell.textContent = index + 1;
        }
        if (index == 0) {
            row.classList.add("profile-card__table-row--first");
        } else if (index == 1) {
            row.classList.add("profile-card__table-row--second");
        } else if (index == 2) {
            row.classList.add("profile-card__table-row--third");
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

function initializeProfilePage() {
    for (let index = 0; index < profileSortButtons.length; index++) {
        profileSortButtons[index].addEventListener("click", (() => {
            const clickedButton = profileSortButtons[index];
            const sortType = clickedButton.dataset.sortType;
            if (sortType === undefined) {
                return;
            }

            for (let index = 0; index < profileSortButtons.length; index++) {
                profileSortButtons[index].classList.remove("profile-card__sort-button--active");
            }

            clickedButton.classList.add("profile-card__sort-button--active");
            sortProfileMazeRuns(sortType);
        }), false);
    }

    const startSort = "total-score";
    sortProfileMazeRuns(startSort);
    for (let index = 0; index < profileSortButtons.length; index++) {
        if (profileSortButtons[index].dataset.sortType == startSort) {
            profileSortButtons[index].classList.add("profile-card__sort-button--active");
            break;
        }
    }
}
initializeProfilePage();

function setDeleteButtonLogic() {
    document.querySelector('.profile-card__delete-button').addEventListener('click', async function() {
        await fetch('/account/delete', {
            method: 'DELETE'
        });
    }, false);
}
setDeleteButtonLogic();