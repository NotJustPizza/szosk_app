import { Component, OnInit, Input } from "@angular/core";
import { ExtendedTable } from "src/app/shared/models/table/extended-table";
import { AuthService } from "../../../../auth/services/auth.service";
import { User } from "../../../../auth/models/user";
import { TableButton } from "../../../models/table/table-button";
import pdfMake from "pdfmake";
import { cloneDeep } from "lodash";
import pdfFonts from "pdfmake/build/vfs_fonts";
pdfMake.vfs = pdfFonts.pdfMake.vfs;

@Component({
  selector: "app-extended-table",
  templateUrl: "./extended-table.component.html",
  styleUrls: ["./extended-table.component.scss"],
})
export class ExtendedTableComponent implements OnInit {
  @Input() showPDF: boolean;
  @Input() showExcel: boolean;
  @Input() data: ExtendedTable;
  @Input() title: string;
  public currentUser: User;

  constructor(private authService: AuthService) {}

  ngOnInit() {
    this.currentUser = this.authService.currentUser.value;
  }

  isButton(val) {
    return val instanceof TableButton;
  }

  private getDataToExport() {
    let rows = this.parseRows(this.data.rows);
    const headers = this.popActionColumn([this.data.headers]);
    rows.unshift(headers[0]);
    return rows;
  }

  public downloadAsPDF() {
    const rows = this.getDataToExport();
    var docDefinition = {
      content: [
        {
          layout: "lightHorizontalLines",
          table: {
            headerRows: 1,
            body: rows,
          },
        },
      ],
      defaultStyle: {
        fontSize: 10,
      }
    };
    pdfMake.tableLayouts = {
      exampleLayout: {
        hLineWidth: function (i, node) {
          if (i === 0 || i === node.table.body.length) {
            return 0;
          }
          return i === node.table.headerRows ? 2 : 1;
        },
        vLineWidth: function (i) {
          return 0;
        },
        hLineColor: function (i) {
          return i === 1 ? "black" : "#aaa";
        },
        paddingLeft: function (i) {
          return i === 0 ? 0 : 8;
        },
        paddingRight: function (i, node) {
          return i === node.table.widths.length - 1 ? 0 : 8;
        },
      },
    };

    pdfMake.createPdf(docDefinition).download();
  }

  public downloadAsExcel() {
    const rows = this.getDataToExport();
    let CsvString = "";
    rows.forEach(function (RowItem, RowIndex) {
      RowItem.forEach(function (ColItem, ColIndex) {
        CsvString += ColItem + ",";
      });
      CsvString += "\r\n";
    });
    CsvString = "data:application/csv," + encodeURIComponent(CsvString);
    let x = document.createElement("A");
    x.setAttribute("href", CsvString);
    x.setAttribute("download", "excel.csv");
    document.body.appendChild(x);
    x.click();
  }

  private parseRows(rows) {
    const result = [];
    for (let row of rows) {
      const newColumn = [];
      for (let column of row) {
        if (this.isButton(column)) {
          newColumn.push(column.text);
          continue;
        }
        if(typeof column == "string") {
          column = column.replace(",", "");
        }
        newColumn.push(column);
      }
      result.push(newColumn);
    }

    return result;
  }

  private popActionColumn(data) {
    const resultData = [];
    const dataCopy = cloneDeep(data);
    for (let row of dataCopy) {
      row.pop(row.length - 1);
      resultData.push(row);
    }
    return resultData;
  }
}
