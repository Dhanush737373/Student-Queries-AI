import math
from typing import Dict, Any

def calculate_attendance_status(attended: int, total: int, target: float = 75.0) -> Dict[str, Any]:
    """
    Calculates student attendance percentage, bunks available, or lectures needed.
    Formula:
    If current % < target:
        classes_needed = ceil((target * total - 100 * attended) / (100 - target))
    If current % >= target:
        bunks_available = floor((100 * attended - target * total) / target)
    """
    if total <= 0:
        return {
            "current_percentage": 0.0,
            "target_percentage": target,
            "status": "No Classes Held",
            "classes_needed": 0,
            "bunks_available": 0,
            "message": "No classes have been recorded yet."
        }

    current_pct = round((attended / total) * 100, 2)

    if current_pct >= target:
        # How many consecutive classes can be skipped without dropping below target
        bunks = math.floor((100 * attended - target * total) / target)
        bunks = max(0, bunks)
        status = "On Track"
        if bunks > 0:
            message = f"You are in a safe zone! You can afford to miss {bunks} lecture{'s' if bunks > 1 else ''} while maintaining at least {target}% attendance."
        else:
            message = f"You are currently at {current_pct}%. Do not miss the next class to maintain your minimum {target}% requirement."
        classes_needed = 0
    else:
        # Classes needed
        numerator = (target * total) - (100 * attended)
        denominator = 100 - target
        if denominator <= 0:
            classes_needed = 999
        else:
            classes_needed = math.ceil(numerator / denominator)
            classes_needed = max(1, classes_needed)
            
        if current_pct < 65.0:
            status = "Critical Shortage"
            message = f"Warning: You are critically short at {current_pct}%. You must attend the next {classes_needed} consecutive lecture{'s' if classes_needed > 1 else ''} without absence to reach {target}%."
        else:
            status = "Shortage Warning"
            message = f"Attendance is {current_pct}%, which is below the {target}% threshold. Attend {classes_needed} more consecutive lecture{'s' if classes_needed > 1 else ''} to become eligible."
        bunks = 0

    return {
        "current_percentage": current_pct,
        "target_percentage": target,
        "status": status,
        "classes_needed": classes_needed,
        "bunks_available": bunks,
        "message": message
    }
