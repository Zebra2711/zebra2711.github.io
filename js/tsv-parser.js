// source: https://github.com/ricardobeat/TSV.git

(function () {
  var br = "\n";

  function extend(o) {
    Array.prototype.slice.call(arguments, 1).forEach(function (source) {
      if (!source) return;
      for (var keys = Object.keys(source), i = 0; i < keys.length; i++) {
        var key = keys[i];
        o[key] = source[key];
      }
    });
    return o;
  }

  function unquote(str) {
    if (typeof str !== "string") return str;
    str = str.trim();
    var match;
    return ((match = str.match(/(['"]?)(.*)\1/)) && match[2]) || str;
  }

  function comments(line) {
    return line.trim() && !line.startsWith("#");
  }

  function getValues(line, sep) {
    return line.split(sep).map((value) => {
      value = unquote(value);
      var num = +value;
      return num.toString() === value || value === "0" ? num : value;
    });
  }

  function Parser(sep, options) {
    var opt = extend({ header: true }, options);
    this.sep = sep;
    this.header = opt.header;
  }

  Parser.prototype.stringify = function (data) {
    var sep = this.sep,
      head = !!this.header,
      keys = typeof data[0] === "object" && Object.keys(data[0]),
      header = keys && keys.join(sep),
      output = head ? header + br : "";
    if (!data || !keys) return "";
    return (
      output +
      data
        .map(function (obj) {
          var item = keys ? {} : [];
          var values = keys.reduce(function (p, key) {
            p.push(obj[key]);
            return p;
          }, []);
          return values.join(sep);
        })
        .join(br)
    );
  };

  Parser.prototype.parse = function (tsv) {
    if (!tsv || typeof tsv !== "string") {
      console.error("Invalid TSV input: empty or not a string");
      return [];
    }
    var sep = this.sep;
    var lines = tsv.split(/[\n\r]+/).filter(comments);
    if (lines.length < 1) {
      console.error("No valid lines in TSV after filtering");
      return [];
    }
    var head = !!this.header;
    var keys = head ? getValues(lines.shift(), sep) : {};
    if (lines.length < 1) {
      console.error("No data rows in TSV");
      return [];
    }
    return lines
      .map((line) => {
        var item = head ? {} : [];
        var values = getValues(line, sep);
        if (values.length !== keys.length) {
          console.warn(
            `Line has ${values.length} values, expected ${keys.length}: ${line}`,
          );
          return null;
        }
        return values.reduce(function (item, val, i) {
          item[keys[i] || i] = val;
          return item;
        }, item);
      })
      .filter((item) => item !== null);
  };

  var TSV = new Parser("\t");
  extend(TSV, { TSV: TSV, CSV: new Parser(","), Parser: Parser });
  window.TSV = TSV;
  console.log("TSV parser initialized:", TSV);
}).call(window);
