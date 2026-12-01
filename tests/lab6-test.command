#!/bin/bash
# Dwuklik w Finderze (za 1. razem: prawy klik → Otwórz): testy laboratorium 6
"$(dirname "$0")/scripts/run-tests.sh" lab6 AddPhotosAndEquipment
echo; read -n 1 -s -r -p "Gotowe – naciśnij dowolny klawisz, aby zamknąć..."
