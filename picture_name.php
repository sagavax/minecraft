<?php include "includes/dbconnect.php";

if (!isset($_POST['picture_title'], $_POST['image_id'])) {
    http_response_code(400);
    die("Missing parameters");
}

$image_name = trim($_POST['picture_title']);
$image_id = (int)$_POST['image_id'];

$stmt = mysqli_prepare($link, "UPDATE pictures SET picture_title=? WHERE picture_id=?");
mysqli_stmt_bind_param($stmt, "si", $image_name, $image_id);
if (!mysqli_stmt_execute($stmt)) {
    http_response_code(500);
    die(mysqli_error($link));
}
mysqli_stmt_close($stmt);
