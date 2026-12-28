# checkRule

## 패치 번호
- `cowork/LastPatchNumber_N.N.N`의 파일 이름이 마지막 리비전 번호
- main에 올릴 때는 pull 한 뒤 `bash tools/ship.sh --next`로 다음 번호를 보고 그 번호로 패치 노트를 쓴 다음 `bash tools/ship.sh "한글" "English"`로 올림
- 버전 번호와 LastPatchNumber 파일 이름은 ship.sh가 바꿈. 직접 바꾸지 않아도 됨
- 같은 날은 끝 숫자 +1, 날이 바뀐 뒤 첫 배포는 가운데 +1·끝 0 (한국 시간)
